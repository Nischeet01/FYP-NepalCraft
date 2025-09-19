# shop/admin.py
from django.contrib import admin
from .models import Category, Product, CoCreateRequest

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug")
    prepopulated_fields = {"slug": ("name",)}

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "category", "price", "in_stock", "rating")
    list_filter = ("category",)
    search_fields = ("name", "artisan_name")
    prepopulated_fields = {"slug": ("name",)}

@admin.register(CoCreateRequest)
class CoCreateAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "email", "created_at")
    readonly_fields = ("created_at",)
