from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

# Create your models here.

class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('artisan', 'Artisan'),
        ('customer', 'Customer'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.role}"
    
    @property
    def is_admin(self):
        return self.role == 'admin'
    
    @property
    def is_artisan(self):
        return self.role == 'artisan'
    
    @property
    def is_customer(self):
        return self.role == 'customer'
class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name

class Product(models.Model):
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)
    image_url = models.URLField(blank=True)
    image = models.ImageField(upload_to="products/", null=True, blank=True)
    artisan = models.ForeignKey(User, on_delete=models.CASCADE, related_name="products", null=True, blank=True)
    artisan_name = models.CharField(max_length=120, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    in_stock = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.name

class CoCreateRequest(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    ]

    # Requester details (kept for legacy form submissions/display)
    name = models.CharField(max_length=120, blank=True, default="")
    email = models.EmailField(blank=True, default="")

    # New collaboration fields
    title = models.CharField(max_length=150, null=True, blank=True)
    description = models.TextField(blank=True, default="")
    image = models.ImageField(upload_to="cocreate/", null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")
    artisan = models.ForeignKey(User, on_delete=models.CASCADE, related_name="incoming_collab_requests", null=True, blank=True)
    requester = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="sent_collab_requests")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        artisan_username = getattr(self.artisan, 'username', 'unknown')
        title = self.title or '(no title)'
        return f"CoCreate '{title}' to {artisan_username} by {self.name} <{self.email}>"


# Signal to create UserProfile when User is created
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    if hasattr(instance, 'profile'):
        instance.profile.save()


class ArtisanProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='artisan_profile')
    bio = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    location = models.CharField(max_length=100, blank=True)
    facebook_link = models.URLField(blank=True)
    instagram_link = models.URLField(blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ArtisanProfile({self.user.username})"


@receiver(post_save, sender=UserProfile)
def create_artisan_profile_when_role_artisan(sender, instance, created, **kwargs):
    """Ensure an ArtisanProfile exists whenever a user becomes an artisan."""
    try:
        if instance.is_artisan and not hasattr(instance.user, 'artisan_profile'):
            ArtisanProfile.objects.create(user=instance.user)
    except Exception:
        # Avoid hard failing on signal
        pass


class ArtisanStory(models.Model):
    artisan = models.ForeignKey(User, on_delete=models.CASCADE, related_name='stories')
    caption = models.TextField()
    image = models.ImageField(upload_to='stories/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Story({self.artisan.username} @ {self.created_at:%Y-%m-%d})"