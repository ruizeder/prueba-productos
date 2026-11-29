from decimal import Decimal
from rest_framework import serializers
from .models import Producto


class ProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = [
            'id',
            'nombre',
            'descripcion',
            'precio',
            'categoria',
            'stock',
            'estado',
            'fecha_registro',
        ]
        read_only_fields = ['id', 'fecha_registro']
        extra_kwargs = {
            'nombre': {
                'error_messages': {
                    'required': 'El nombre del producto es obligatorio.',
                    'blank': 'El nombre del producto no puede estar vacío.',
                }
            },
            'precio': {
                'error_messages': {
                    'required': 'El precio es obligatorio.',
                    'invalid': 'Ingresa un precio numérico válido.',
                    'null': 'El precio no puede ser nulo.',
                }
            },
            'categoria': {
                'error_messages': {
                    'required': 'La categoría es obligatoria.',
                    'blank': 'La categoría no puede estar vacía.',
                }
            },
            'stock': {
                'error_messages': {
                    'required': 'El stock es obligatorio.',
                    'invalid': 'Ingresa una cantidad entera válida para el stock.',
                    'null': 'El stock no puede ser nulo.',
                }
            },
            'estado': {
                'error_messages': {
                    'invalid_choice': 'El estado debe ser "activo" o "inactivo".',
                }
            },
        }

    def validate_nombre(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('El nombre del producto no puede estar vacío.')
        return cleaned

    def validate_categoria(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('La categoría no puede estar vacía.')
        return cleaned

    def validate_precio(self, value: Decimal) -> Decimal:
        if value <= Decimal('0'):
            raise serializers.ValidationError('El precio debe ser mayor a 0.')
        return value

    def validate_stock(self, value: int) -> int:
        if value < 0:
            raise serializers.ValidationError('El stock no puede ser negativo.')
        return value