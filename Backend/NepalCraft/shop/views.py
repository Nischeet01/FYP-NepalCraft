from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenBlacklistView
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from django.http import JsonResponse
from django.db.models import Q
from .models import Category, Product, CoCreateRequest
from .serializers import (
    CategorySerializer, ProductSerializer, CoCreateRequestSerializer, 
    UserSerializer, RegisterSerializer, PasswordResetSerializer,
    PasswordResetConfirmSerializer, EmailVerificationSerializer
)
from .expert_system import ExpertSystem

class ProductViewSet(viewsets.ModelViewSet):   
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.select_related("category").all().order_by("id")
        cat = self.request.query_params.get("category")
        if cat and cat != "all":
            qs = qs.filter(category__slug=cat)
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(name__icontains=q)
        return qs


class CategoryViewSet(viewsets.ModelViewSet):   
    queryset = Category.objects.all().order_by("id")
    serializer_class = CategorySerializer

class CoCreateRequestViewSet(viewsets.ModelViewSet):
    queryset = CoCreateRequest.objects.all()
    serializer_class = CoCreateRequestSerializer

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
            
            return Response({
                'message': 'User created successfully. Please check your email to verify your account.',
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
