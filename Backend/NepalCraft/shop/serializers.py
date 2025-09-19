from rest_framework import serializers
from .models import Category, Product, CoCreateRequest

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    class Meta:
        model = Product
        fields = ['id','name','slug','price','description','image_url','artisan_name','rating','in_stock','category']

class CoCreateRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoCreateRequest
        fields = '__all__'
