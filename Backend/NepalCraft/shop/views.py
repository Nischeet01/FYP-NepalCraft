from rest_framework import viewsets, mixins
from .models import Category, Product, CoCreateRequest
from .serializers import CategorySerializer, ProductSerializer, CoCreateRequestSerializer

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
