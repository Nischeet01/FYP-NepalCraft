"""
URL configuration for NepalCraft project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from shop.views import (
    ProductViewSet, CategoryViewSet, CoCreateRequestViewSet, QuizRecommendationViewSet, ExpertQuizView, ArtisanProfileViewSet, ArtisanStoryViewSet, ArtisanSearchView,
    RegisterView, UserView, CustomTokenObtainPairView, CustomTokenRefreshView, CustomTokenBlacklistView,
    PasswordResetView, PasswordResetConfirmView, EmailVerificationView, SendVerificationEmailView
)

router = DefaultRouter()
router.register(r"products", ProductViewSet, basename="product")
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"co-create", CoCreateRequestViewSet, basename="co-create")
router.register(r"quiz", QuizRecommendationViewSet, basename="quiz")
router.register(r"artisan-profile", ArtisanProfileViewSet, basename="artisan-profile")
router.register(r"stories", ArtisanStoryViewSet, basename="stories")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    # Alias for CoCreate to support /api/cocreate/
    path("api/cocreate/", CoCreateRequestViewSet.as_view({"get": "list", "post": "create"}), name="cocreate"),
    path("api/cocreate/<int:pk>/", CoCreateRequestViewSet.as_view({"get": "retrieve"}), name="cocreate-detail"),
    path("api/expert-quiz/", ExpertQuizView.as_view(), name="expert-quiz"),
    path("api/artisans/", ArtisanSearchView.as_view(), name="artisan-search"),
    # Authentication endpoints
    path("api/register/", RegisterView.as_view(), name="register"),
    path("api/login/", CustomTokenObtainPairView.as_view(), name="login"),
    path("api/refresh/", CustomTokenRefreshView.as_view(), name="refresh"),
    path("api/logout/", CustomTokenBlacklistView.as_view(), name="logout"),
    path("api/user/", UserView.as_view(), name="user"),
    # Password reset endpoints
    path("api/password-reset/", PasswordResetView.as_view(), name="password-reset"),
    path("api/password-reset-confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
    # Email verification endpoints
    path("api/verify-email/", EmailVerificationView.as_view(), name="verify-email"),
    path("api/send-verification-email/", SendVerificationEmailView.as_view(), name="send-verification-email"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
