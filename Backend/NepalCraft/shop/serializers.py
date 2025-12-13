from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from .models import Category, Product, CoCreateRequest, UserProfile, ArtisanProfile, ArtisanStory

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    image = serializers.ImageField(allow_null=True, required=False)
    artisan_username = serializers.CharField(source='artisan.username', read_only=True)
    artisan_profile_picture = serializers.CharField(source='artisan.artisan_profile.profile_picture', read_only=True)
    
    class Meta:
        model = Product
        fields = ['id','name','slug','price','description','image_url','image','artisan','artisan_name','artisan_username','artisan_profile_picture','rating','in_stock','category']

class ProductCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['name', 'description', 'price', 'category', 'image']
    
    def create(self, validated_data):
        # Automatically set the artisan to the current user
        validated_data['artisan'] = self.context['request'].user
        validated_data['artisan_name'] = self.context['request'].user.username
        validated_data['slug'] = validated_data['name'].lower().replace(' ', '-')
        validated_data['in_stock'] = 1  # Default to in stock
        return super().create(validated_data)

class ProductUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['name', 'description', 'price', 'category', 'image']
    
    def update(self, instance, validated_data):
        # Update slug if name changes
        if 'name' in validated_data:
            validated_data['slug'] = validated_data['name'].lower().replace(' ', '-')
        return super().update(instance, validated_data)

class CoCreateRequestSerializer(serializers.ModelSerializer):
    artisan_username = serializers.CharField(source='artisan.username', read_only=True)

    class Meta:
        model = CoCreateRequest
        fields = [
            'id',
            'name',
            'email',
            'title',
            'description',
            'image',
            'status',
            'artisan',
            'artisan_username',
            'requester',
            'created_at',
        ]
        read_only_fields = ['artisan_username', 'requester', 'created_at']
    
    def validate_status(self, value):
        """Validate that status is one of the allowed choices."""
        if value not in ['pending', 'accepted', 'rejected']:
            raise serializers.ValidationError(
                "Status must be one of: pending, accepted, rejected"
            )
        return value


class ArtisanSuggestionSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    profile_picture = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'profile_picture']

    def get_full_name(self, obj: User) -> str:
        full_name = obj.get_full_name().strip()
        return full_name or obj.username

    def get_profile_picture(self, obj: User):
        artisan_profile = getattr(obj, 'artisan_profile', None)
        if artisan_profile and artisan_profile.profile_picture:
            request = self.context.get('request')
            url = artisan_profile.profile_picture.url
            if request:
                return request.build_absolute_uri(url)
            return url
        return None

class ArtisanProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = ArtisanProfile
        fields = ['username', 'bio', 'profile_picture', 'location', 'facebook_link', 'instagram_link', 'joined_at']

class ArtisanStorySerializer(serializers.ModelSerializer):
    artisan = serializers.CharField(source='artisan.username', read_only=True)
    class Meta:
        model = ArtisanStory
        fields = ['id', 'artisan', 'caption', 'image', 'created_at']

class UserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source='profile.role', read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, default='customer', write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'role']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        
        # Only allow artisan and customer roles during registration
        # Admin role can only be assigned via Django admin
        role = attrs.get('role', 'customer')
        if role == 'admin':
            raise serializers.ValidationError("Admin role cannot be assigned during registration")
        
        if role not in ['artisan', 'customer']:
            raise serializers.ValidationError("Role must be either 'artisan' or 'customer'")
        
        return attrs
    
    def create(self, validated_data):
        role = validated_data.pop('role')
        validated_data.pop('password_confirm')
        
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            is_active=True  # For development - no email verification required
        )
        
        # Update the user's profile role
        if hasattr(user, 'profile'):
            user.profile.role = role
            user.profile.save()
        
        return user

class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def validate_email(self, value):
        try:
            User.objects.get(email=value)
        except User.DoesNotExist:
            raise serializers.ValidationError("No user found with this email address")
        return value

class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    uid = serializers.CharField()
    new_password = serializers.CharField(min_length=8)
    new_password_confirm = serializers.CharField()
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs

class EmailVerificationSerializer(serializers.Serializer):
    token = serializers.CharField()
    uid = serializers.CharField()
