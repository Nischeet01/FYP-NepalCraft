"""
Expert System for NepalCraft Product Recommendations

This module implements a rule-based expert system that analyzes user quiz answers
and provides product recommendations with confidence scores and reasoning.
"""

from typing import Dict, List, Tuple, Any
from decimal import Decimal
from .models import Product, Category


class ExpertSystem:
    """
    Rule-based expert system for product recommendations.
    
    Uses IF-THEN rules to map user preferences to product categories and price ranges,
    then provides recommendations with confidence scores and reasoning.
    """
    
    def __init__(self):
        self.rules = self._initialize_rules()
    
    def _initialize_rules(self) -> List[Dict[str, Any]]:
        """
        Initialize the knowledge base with IF-THEN rules based on the specified rule table.
        
        Returns:
            List of rule dictionaries containing conditions, actions, and metadata.
        """
        return [
            # Rule 1: IF Style = "Traditional" AND Budget = "Low" → Recommend Handmade under Rs. 1000
            {
                'id': 'rule_1',
                'conditions': {'style': 'traditional', 'budget': 'low'},
                'action': {'category_keywords': ['handmade', 'traditional'], 'max_price': 1000},
                'reasoning': 'Traditional + Low Budget',
                'confidence': 0.9
            },
            
            # Rule 2: IF Style = "Traditional" AND Budget = "High" → Recommend Premium handicrafts
            {
                'id': 'rule_2',
                'conditions': {'style': 'traditional', 'budget': 'high'},
                'action': {'category_keywords': ['premium', 'handicraft', 'traditional'], 'min_price': 2000},
                'reasoning': 'Traditional + High Budget',
                'confidence': 0.9
            },
            
            # Rule 3: IF Style = "Modern" AND Interest = "Fashion" → Recommend Clothing & Pashmina
            {
                'id': 'rule_3',
                'conditions': {'style': 'modern', 'interest': 'fashion'},
                'action': {'category_keywords': ['clothing', 'pashmina', 'textile', 'fashion']},
                'reasoning': 'Modern + Fashion Interest',
                'confidence': 0.85
            },
            
            # Rule 4: IF Style = "Modern" AND Interest = "Home" → Recommend Modern Home Décor
            {
                'id': 'rule_4',
                'conditions': {'style': 'modern', 'interest': 'home'},
                'action': {'category_keywords': ['decor', 'home', 'modern', 'furniture']},
                'reasoning': 'Modern + Home Interest',
                'confidence': 0.85
            },
            
            # Rule 5: IF Eco-friendly = "Yes" → Recommend Sustainable / Recycled Crafts
            {
                'id': 'rule_5',
                'conditions': {'eco_friendly': 'yes'},
                'action': {'category_keywords': ['sustainable', 'recycled', 'eco', 'organic']},
                'reasoning': 'Eco-friendly Preference',
                'confidence': 0.8
            },
            
            # Rule 6: IF Gift Purpose = "Yes" → Recommend Jewelry / Souvenirs
            {
                'id': 'rule_6',
                'conditions': {'gift_purpose': 'yes'},
                'action': {'category_keywords': ['jewelry', 'souvenir', 'gift', 'accessory']},
                'reasoning': 'Gift Purpose',
                'confidence': 0.8
            },
            
            # Rule 7: IF Local Artisan Support = "Yes" → Recommend Artisan-made exclusives
            {
                'id': 'rule_7',
                'conditions': {'artisan_support': 'yes'},
                'action': {'category_keywords': ['artisan', 'handmade', 'exclusive', 'traditional']},
                'reasoning': 'Local Artisan Support',
                'confidence': 0.85
            },
            
            # Rule 8: IF Budget = "Medium" → Recommend products between Rs. 1000 – 5000
            {
                'id': 'rule_8',
                'conditions': {'budget': 'medium'},
                'action': {'min_price': 1000, 'max_price': 5000},
                'reasoning': 'Medium Budget Range',
                'confidence': 0.7
            }
        ]
    
    def evaluate_answers(self, answers: Dict[str, str]) -> List[Dict[str, Any]]:
        """
        Evaluate user answers against the rule base and return matching rules.
        
        Args:
            answers: Dictionary of user answers from quiz
            
        Returns:
            List of matching rules with their confidence scores
        """
        matching_rules = []
        
        for rule in self.rules:
            if self._rule_matches(rule['conditions'], answers):
                matching_rules.append({
                    'rule_id': rule['id'],
                    'action': rule['action'],
                    'reasoning': rule['reasoning'],
                    'confidence': rule['confidence']
                })
        
        return matching_rules
    
    def _rule_matches(self, conditions: Dict[str, str], answers: Dict[str, str]) -> bool:
        """
        Check if a rule's conditions match the user's answers.
        
        Args:
            conditions: Rule conditions to check
            answers: User's quiz answers
            
        Returns:
            True if all conditions match, False otherwise
        """
        for key, expected_value in conditions.items():
            if key not in answers or answers[key] != expected_value:
                return False
        return True
    
    def get_recommendations(self, answers: Dict[str, str], limit: int = 10) -> Dict[str, Any]:
        """
        Get product recommendations based on user answers.
        
        Args:
            answers: User's quiz answers
            limit: Maximum number of recommendations to return
            
        Returns:
            Dictionary containing recommendations, reasoning, and metadata
        """
        # Get matching rules
        matching_rules = self.evaluate_answers(answers)
        
        if not matching_rules:
            return {
                'recommendations': [],
                'reasoning': 'No specific preferences matched. Here are some popular items.',
                'confidence': 0.0,
                'rules_applied': []
            }
        
        # Build query filters from matching rules
        query_filters = self._build_query_filters(matching_rules)
        
        # Get products based on filters
        products = self._query_products(query_filters)
        
        # Calculate confidence scores for each product
        scored_products = self._calculate_product_scores(products, matching_rules)
        
        # Sort by confidence score and limit results
        sorted_products = sorted(scored_products, key=lambda x: x['confidence'], reverse=True)
        recommendations = sorted_products[:limit]
        
        # Generate combined reasoning
        reasoning = self._generate_reasoning(matching_rules)
        
        return {
            'recommendations': recommendations,
            'reasoning': reasoning,
            'confidence': max([rule['confidence'] for rule in matching_rules]) if matching_rules else 0.0,
            'rules_applied': [rule['rule_id'] for rule in matching_rules]
        }
    
    def _build_query_filters(self, matching_rules: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Build database query filters from matching rules.
        
        Args:
            matching_rules: List of matching rules
            
        Returns:
            Dictionary of filters for database query
        """
        filters = {}
        category_keywords = set()
        min_price = None
        max_price = None
        
        for rule in matching_rules:
            action = rule['action']
            
            # Collect category keywords
            if 'category_keywords' in action:
                category_keywords.update(action['category_keywords'])
            
            # Collect price constraints
            if 'min_price' in action:
                min_price = max(min_price or 0, action['min_price'])
            if 'max_price' in action:
                max_price = min(max_price or float('inf'), action['max_price'])
        
        # Build filters
        if category_keywords:
            filters['category_keywords'] = list(category_keywords)
        if min_price is not None:
            filters['min_price'] = min_price
        if max_price is not None and max_price != float('inf'):
            filters['max_price'] = max_price
            
        return filters
    
    def _query_products(self, filters: Dict[str, Any]) -> List[Product]:
        """
        Query products from database based on filters.
        
        Args:
            filters: Dictionary of filters to apply
            
        Returns:
            List of Product objects
        """
        queryset = Product.objects.select_related('category').filter(in_stock__gt=0)
        
        # Apply category keyword filters
        if 'category_keywords' in filters:
            category_keywords = filters['category_keywords']
            # Filter by category name containing any of the keywords
            from django.db.models import Q
            category_filter = Q()
            for keyword in category_keywords:
                category_filter |= Q(category__name__icontains=keyword)
            queryset = queryset.filter(category_filter)
        
        # Apply price filters
        if 'min_price' in filters:
            queryset = queryset.filter(price__gte=filters['min_price'])
        if 'max_price' in filters:
            queryset = queryset.filter(price__lte=filters['max_price'])
        
        return list(queryset)
    
    def _calculate_product_scores(self, products: List[Product], matching_rules: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Calculate confidence scores for products based on matching rules.
        
        Args:
            products: List of Product objects
            matching_rules: List of matching rules
            
        Returns:
            List of products with confidence scores
        """
        scored_products = []
        
        for product in products:
            # Base confidence from matching rules
            base_confidence = max([rule['confidence'] for rule in matching_rules]) if matching_rules else 0.0
            
            # Additional scoring based on product attributes
            additional_score = 0.0
            
            # Boost score for high-rated products
            if product.rating and float(product.rating) >= 4.0:
                additional_score += 0.1
            
            # Boost score for products with artisan names (handmade indicator)
            if product.artisan_name:
                additional_score += 0.05
            
            # Boost score for products with good descriptions
            if product.description and len(product.description) > 50:
                additional_score += 0.05
            
            final_confidence = min(1.0, base_confidence + additional_score)
            
            scored_products.append({
                'id': product.id,
                'name': product.name,
                'slug': product.slug,
                'price': str(product.price),
                'description': product.description,
                'image_url': product.image_url,
                'image': (product.image.url if getattr(product, 'image', None) else None),
                'artisan_name': product.artisan_name,
                'rating': str(product.rating),
                'in_stock': product.in_stock,
                'category': {
                    'id': product.category.id,
                    'name': product.category.name,
                    'slug': product.category.slug
                },
                'confidence': final_confidence
            })
        
        return scored_products
    
    def _generate_reasoning(self, matching_rules: List[Dict[str, Any]]) -> str:
        """
        Generate human-readable reasoning from matching rules.
        
        Args:
            matching_rules: List of matching rules
            
        Returns:
            String explaining the recommendation reasoning
        """
        if not matching_rules:
            return "Based on your preferences, here are some recommended products."
        
        reasoning_parts = []
        for rule in matching_rules:
            reasoning_parts.append(rule['reasoning'])
        
        if len(reasoning_parts) == 1:
            return f"Recommended because you chose {reasoning_parts[0]}."
        else:
            return f"Recommended because you chose {', '.join(reasoning_parts[:-1])} and {reasoning_parts[-1]}."

