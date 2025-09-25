# shop/admin.py
from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Product, CoCreateRequest

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug")
    prepopulated_fields = {"slug": ("name",)}

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "category", "price", "in_stock", "rating", "image_preview")
    list_display_links = ("name",)
    list_filter = ("category",)
    search_fields = ("name", "artisan_name")
    prepopulated_fields = {"slug": ("name",)}
    fields = (
        "category",
        "name",
        "slug",
        "price",
        "description",
        "artisan_name",
        "rating",
        "in_stock",
        "image_url",
        "image",
        "image_preview",
    )
    readonly_fields = ("image_preview",)

    def image_preview(self, obj):
        if getattr(obj, "image", None):
            try:
                return format_html('<img src="{}" style="max-height: 120px;" />', obj.image.url)
            except Exception:
                return "(no image)"
        return "(no image)"
    image_preview.short_description = "Current image"

@admin.register(CoCreateRequest)
class CoCreateAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "email", "created_at")
    readonly_fields = ("created_at",)
