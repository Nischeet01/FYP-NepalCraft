from rest_framework import viewsets, mixins, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny, BasePermission
from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenBlacklistView
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from django.http import JsonResponse
from django.db.models import Q, Value, CharField
from django.db.models.functions import Concat, Coalesce
from .models import Category, Product, CoCreateRequest, UserProfile, ArtisanProfile, ArtisanStory
from .serializers import (
    CategorySerializer, ProductSerializer, ProductCreateSerializer, ProductUpdateSerializer, CoCreateRequestSerializer, 
    ArtisanSuggestionSerializer, UserSerializer, RegisterSerializer, PasswordResetSerializer,
    PasswordResetConfirmSerializer, EmailVerificationSerializer, ArtisanProfileSerializer, ArtisanStorySerializer
)
from .expert_system import ExpertSystem

# Custom Permission Classes
class IsAdminOrReadOnly(BasePermission):
    """
    Custom permission to only allow admins to edit objects.
    """
    def has_permission(self, request, view):
        # Read permissions are allowed to any request,
        # so we'll always allow GET, HEAD or OPTIONS requests.
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        # Write permissions are only allowed to admin users.
        return (request.user and 
                request.user.is_authenticated and 
                hasattr(request.user, 'profile') and 
                request.user.profile.is_admin)

class IsArtisanOrAdmin(BasePermission):
    """
    Custom permission to only allow artisans and admins to create/edit products.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        
        if not hasattr(request.user, 'profile'):
            return False
            
        return request.user.profile.is_artisan or request.user.profile.is_admin

class IsAdmin(BasePermission):
    """
    Custom permission to only allow admin users.
    """
    def has_permission(self, request, view):
        return (request.user and 
                request.user.is_authenticated and 
                hasattr(request.user, 'profile') and 
                request.user.profile.is_admin)

class ProductViewSet(viewsets.ModelViewSet):   
    permission_classes = [IsArtisanOrAdmin]

    def get_serializer_class(self):
        if self.action == 'create':
            return ProductCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return ProductUpdateSerializer
        return ProductSerializer

    def get_queryset(self):
        qs = Product.objects.select_related("category", "artisan", "artisan__artisan_profile").all().order_by("-id")
        
        # Filter by artisan if mine=true parameter is provided
        mine = self.request.query_params.get("mine")
        if mine and self.request.user.is_authenticated:
            qs = qs.filter(artisan=self.request.user)
        
        # Filter by artisan username
        artisan = self.request.query_params.get("artisan")
        if artisan:
            qs = qs.filter(artisan__username=artisan)
        
        cat = self.request.query_params.get("category")
        if cat and cat != "all":
            qs = qs.filter(category__slug=cat)
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(name__icontains=q)
        return qs
    
    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        """
        if self.action in ['list', 'retrieve']:
            permission_classes = [AllowAny]  # Anyone can view products
        else:
            permission_classes = [IsArtisanOrAdmin]  # Only artisans and admins can create/edit/delete
        return [permission() for permission in permission_classes]
    
    def perform_create(self, serializer):
        # The artisan is automatically set in the serializer's create method
        serializer.save()
    
    def perform_update(self, serializer):
        # Only allow artisans to edit their own products
        if self.request.user == serializer.instance.artisan:
            serializer.save()
        else:
            raise PermissionDenied("You can only edit your own products.")
    
    def perform_destroy(self, instance):
        # Only allow artisans to delete their own products
        if self.request.user == instance.artisan:
            instance.delete()
        else:
            raise PermissionDenied("You can only delete your own products.")


class CategoryViewSet(viewsets.ModelViewSet):   
    queryset = Category.objects.all().order_by("id")
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

class CoCreateRequestViewSet(viewsets.ModelViewSet):
    queryset = CoCreateRequest.objects.all().order_by('-created_at')
    serializer_class = CoCreateRequestSerializer
    permission_classes = [AllowAny]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        qs = super().get_queryset()
        
        # Filter by artisan if mine=true parameter is provided (for logged-in artisan)
        mine = self.request.query_params.get("mine")
        if mine == "true" and self.request.user.is_authenticated:
            qs = qs.filter(artisan=self.request.user)
        
        # Filter by artisan username
        artisan = self.request.query_params.get("artisan")
        if artisan:
            qs = qs.filter(artisan__username=artisan)
        
        # Filter by status
        status = self.request.query_params.get("status")
        if status:
            qs = qs.filter(status=status)
        
        # Search by query
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(
                Q(title__icontains=q) | 
                Q(description__icontains=q) |
                Q(name__icontains=q)
            )
        
        return qs

    def get_permissions(self):
        """
        Allow anyone to view, but only authenticated users can create.
        Artisans can update their own incoming requests.
        """
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        elif self.action == 'create':
            return [AllowAny()]  # Anyone can create a request
        elif self.action in ['update', 'partial_update']:
            # Only the artisan can update their incoming requests
            return [IsAuthenticated()]
        return [AllowAny()]

    def perform_update(self, serializer):
        """
        Only allow artisans to update requests sent to them.
        """
        instance = serializer.instance
        if instance.artisan and instance.artisan == self.request.user:
            serializer.save()
        else:
            raise PermissionDenied("You can only update requests sent to you.")

class ArtisanProfileViewSet(viewsets.ViewSet):
    parser_classes = [MultiPartParser, FormParser]

    def get_profile(self, user: User):
        # Ensure profile exists for artisans
        if not hasattr(user, 'profile') or not user.profile.is_artisan:
            raise PermissionDenied("Only artisans have editable profiles.")
        profile, _ = ArtisanProfile.objects.get_or_create(user=user)
        return profile

    def list(self, request):
        return Response(status=status.HTTP_405_METHOD_NOT_ALLOWED)

    @action(detail=False, methods=['get', 'put'], url_path='me', permission_classes=[IsAuthenticated])
    def me(self, request):
        profile = self.get_profile(request.user)
        if request.method == 'GET':
            return Response(ArtisanProfileSerializer(profile).data)
        # PUT update
        serializer = ArtisanProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        # pk will be username via router with lookup_field override in urls
        try:
            user = User.objects.get(username=pk)
        except User.DoesNotExist:
            return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        if not hasattr(user, 'profile') or not user.profile.is_artisan:
            return Response({'detail': 'Not an artisan'}, status=status.HTTP_404_NOT_FOUND)
        profile, _ = ArtisanProfile.objects.get_or_create(user=user)
        return Response(ArtisanProfileSerializer(profile).data)


class ArtisanSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        term = request.query_params.get('search', '').strip()
        if not term:
            return Response([], status=status.HTTP_200_OK)

        queryset = (
            User.objects
            .select_related('artisan_profile', 'profile')
            .annotate(
                full_name_value=Concat(
                    Coalesce('first_name', Value('')),
                    Value(' '),
                    Coalesce('last_name', Value('')),
                    output_field=CharField(),
                )
            )
            .filter(profile__role='artisan')
            .filter(
                Q(username__icontains=term)
                | Q(first_name__icontains=term)
                | Q(last_name__icontains=term)
                | Q(full_name_value__icontains=term)
            )
            .order_by('username')[:10]
        )

        serializer = ArtisanSuggestionSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data)


class ArtisanStoryViewSet(viewsets.ModelViewSet):
    queryset = ArtisanStory.objects.select_related('artisan').all()
    serializer_class = ArtisanStorySerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset().order_by('-created_at')
        username = self.request.query_params.get('artisan')
        if username:
            qs = qs.filter(artisan__username=username)
        return qs

    def perform_create(self, serializer):
        # Only artisans can create
        if not hasattr(self.request.user, 'profile') or not self.request.user.profile.is_artisan:
            raise PermissionDenied("Only artisans can post stories.")
        serializer.save(artisan=self.request.user)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.artisan != request.user:
            raise PermissionDenied("You can only delete your own stories.")
        return super().destroy(request, *args, **kwargs)

class QuizRecommendationViewSet(viewsets.ViewSet):
    """
    Expert system viewset for quiz-based product recommendations.
    """
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.expert_system = ExpertSystem()
    
    @action(detail=False, methods=['post'])
    def get_recommendations(self, request):
        """
        Get product recommendations based on quiz answers using expert system.
        
        Expected request body:
        {
            "answers": {
                "style": "traditional|modern",
                "budget": "low|medium|high", 
                "interest": "fashion|home|art|jewelry",
                "eco_friendly": "yes|no",
                "gift_purpose": "yes|no",
                "artisan_support": "yes|no"
            },
            "limit": 10  # optional, defaults to 10
        }
        """
        try:
            answers = request.data.get('answers', {})
            limit = request.data.get('limit', 10)
            
            if not answers:
                return Response(
                    {'error': 'No answers provided'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get recommendations from expert system
            result = self.expert_system.get_recommendations(answers, limit)
            
            # Format response to include reasoning and confidence scores
            response_data = {
                'recommendations': result['recommendations'],
                'reasoning': result['reasoning'],
                'confidence': result['confidence'],
                'rules_applied': result['rules_applied'],
                'count': len(result['recommendations'])
            }
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {'error': f'Error processing recommendations: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ExpertQuizView(APIView):
    """
    Expert system view for quiz-based product recommendations.
    Accepts POST requests with budget, preference, material, and use_case fields.
    """
    
    def post(self, request):
        """
        Get product recommendations based on expert system rules.
        
        Expected request body:
        {
            "budget": "low|medium|high",
            "preference": "traditional|modern|luxury", 
            "material": "wood|metal|stone",
            "use_case": "gift|home|personal"
        }
        """
        try:
            # Extract parameters from request
            budget = request.data.get('budget')
            preference = request.data.get('preference')
            material = request.data.get('material')
            use_case = request.data.get('use_case')
            
            # Validate required parameters
            if not all([budget, preference, material, use_case]):
                return Response(
                    {'error': 'Missing required parameters: budget, preference, material, use_case'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Start with all products
            queryset = Product.objects.select_related('category').filter(in_stock__gt=0)
            
            # Apply budget filters
            if budget == 'low':
                queryset = queryset.filter(price__lt=2000)
            elif budget == 'medium':
                queryset = queryset.filter(price__gte=2000, price__lte=10000)
            elif budget == 'high':
                queryset = queryset.filter(price__gt=10000)
            
            # Apply preference filters
            if preference == 'traditional':
                queryset = queryset.filter(category__slug='handicrafts')
            elif preference == 'modern':
                queryset = queryset.filter(category__slug__in=['painting-art', 'home-decor'])
            elif preference == 'luxury':
                queryset = queryset.filter(category__slug__in=['jewelry', 'accessories'])
            
            # Apply material filters
            if material == 'wood':
                queryset = queryset.filter(description__icontains='wood')
            elif material == 'metal':
                queryset = queryset.filter(description__icontains='metal')
            elif material == 'stone':
                queryset = queryset.filter(description__icontains='stone')
            
            # Apply use case filters
            if use_case == 'gift':
                queryset = queryset.filter(description__icontains='gift')
            elif use_case == 'home':
                queryset = queryset.filter(description__icontains='home')
            elif use_case == 'personal':
                queryset = queryset.filter(description__icontains='personal')
            
            # Apply extra expert rules for better demo
            if preference == 'traditional' and use_case == 'gift':
                # Prioritize products with "festival" in description
                queryset = queryset.filter(description__icontains='festival')
            elif preference == 'modern' and material == 'metal':
                # Prioritize jewelry or decorative items
                queryset = queryset.filter(
                    Q(description__icontains='jewelry') | 
                    Q(description__icontains='decorative') |
                    Q(category__name__icontains='jewelry')
                )
            elif budget == 'high' and preference == 'luxury':
                # Prioritize luxury categories and sort by highest price
                queryset = queryset.filter(category__slug__in=['jewelry', 'accessories']).order_by('-price')
            
            # Get top 5 products
            products = queryset[:5]
            
            # Serialize products
            product_data = []
            for product in products:
                product_data.append({
                    'id': product.id,
                    'name': product.name,
                    'price': str(product.price),
                    'description': product.description,
                    'image_url': product.image_url,
                    'image': (product.image.url if getattr(product, 'image', None) else None),
                    'category': {
                        'id': product.category.id,
                        'name': product.category.name,
                        'slug': product.category.slug
                    }
                })
            
            return Response({
                'recommendations': product_data,
                'count': len(product_data),
                'filters_applied': {
                    'budget': budget,
                    'preference': preference,
                    'material': material,
                    'use_case': use_case
                }
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {'error': f'Error processing expert quiz: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# Authentication Views
class RegisterView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Send verification email
            try:
                token = default_token_generator.make_token(user)
                uid = urlsafe_base64_encode(force_bytes(user.pk))
                verification_url = f"{settings.FRONTEND_URL}/verify-email/{uid}/{token}/"
                
                send_mail(
                    'Welcome to NepalCraft - Verify Your Email',
                    f'Thank you for registering! Please click the link to verify your email: {verification_url}',
                    settings.DEFAULT_FROM_EMAIL,
                    [user.email],
                    fail_silently=False,
                )
            except Exception as e:
                # Don't fail registration if email fails
                pass
            
            return Response({
                'message': 'User created successfully. You can now log in.',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class CustomTokenObtainPairView(TokenObtainPairView):
    permission_classes = [AllowAny]


class CustomTokenRefreshView(TokenRefreshView):
    permission_classes = [AllowAny]


class CustomTokenBlacklistView(TokenBlacklistView):
    permission_classes = [AllowAny]


class PasswordResetView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            user = User.objects.get(email=email)
            
            # Generate token and uid
            token = default_token_generator.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            
            # Send email
            reset_url = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"
            send_mail(
                'Password Reset Request',
                f'Click the link to reset your password: {reset_url}',
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
            
            return Response({
                'message': 'Password reset email sent successfully'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            uid = serializer.validated_data['uid']
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']
            
            try:
                uid = force_str(urlsafe_base64_decode(uid))
                user = User.objects.get(pk=uid)
            except (TypeError, ValueError, OverflowError, User.DoesNotExist):
                return Response({
                    'error': 'Invalid reset link'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            if default_token_generator.check_token(user, token):
                user.set_password(new_password)
                user.save()
                return Response({
                    'message': 'Password reset successfully'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Invalid or expired reset link'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EmailVerificationView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = EmailVerificationSerializer(data=request.data)
        if serializer.is_valid():
            uid = serializer.validated_data['uid']
            token = serializer.validated_data['token']
            
            try:
                uid = force_str(urlsafe_base64_decode(uid))
                user = User.objects.get(pk=uid)
            except (TypeError, ValueError, OverflowError, User.DoesNotExist):
                return Response({
                    'error': 'Invalid verification link'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            if default_token_generator.check_token(user, token):
                user.is_active = True
                user.save()
                return Response({
                    'message': 'Email verified successfully'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Invalid or expired verification link'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SendVerificationEmailView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({
                'error': 'Email is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(email=email)
            if user.is_active:
                return Response({
                    'message': 'Email already verified'
                }, status=status.HTTP_200_OK)
            
            # Generate token and uid
            token = default_token_generator.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            
            # Send verification email
            verification_url = f"{settings.FRONTEND_URL}/verify-email/{uid}/{token}/"
            send_mail(
                'Verify Your Email - NepalCraft',
                f'Click the link to verify your email: {verification_url}',
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
            
            return Response({
                'message': 'Verification email sent successfully'
            }, status=status.HTTP_200_OK)
            
        except User.DoesNotExist:
            return Response({
                'error': 'No user found with this email address'
            }, status=status.HTTP_400_BAD_REQUEST)
