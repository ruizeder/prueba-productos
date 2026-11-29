from decimal import Decimal
from django.db.models import Count, DecimalField, F, Q, Sum, Value
from django.db.models.functions import Coalesce
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Producto
from .serializers import ProductoSerializer


class ProductoViewSet(viewsets.ModelViewSet):
    serializer_class = ProductoSerializer

    def get_queryset(self):
        queryset = Producto.objects.all()
        search = self.request.query_params.get('search', '').strip()
        estado = self.request.query_params.get('estado', '').strip()
        categoria = self.request.query_params.get('categoria', '').strip()

        if search:
            queryset = queryset.filter(
                Q(nombre__icontains=search) | Q(categoria__icontains=search)
            )
        if estado in (Producto.Estado.ACTIVO, Producto.Estado.INACTIVO):
            queryset = queryset.filter(estado=estado)
        if categoria:
            queryset = queryset.filter(categoria__iexact=categoria)

        return queryset

    @action(detail=False, methods=['get'], url_path='reportes')
    def reportes(self, request):
        productos = Producto.objects.all()

        totales = productos.aggregate(
            total_productos=Count('id'),
            activos=Count('id', filter=Q(estado=Producto.Estado.ACTIVO)),
            inactivos=Count('id', filter=Q(estado=Producto.Estado.INACTIVO)),
            stock_total=Coalesce(Sum('stock'), Value(0)),
            valor_inventario_total=Coalesce(
                Sum(
                    F('precio') * F('stock'),
                    output_field=DecimalField(max_digits=14, decimal_places=2),
                ),
                Value(Decimal('0.00')),
            ),
        )

        por_categoria_qs = (
            productos.values('categoria')
            .annotate(
                total_productos=Count('id'),
                activos=Count('id', filter=Q(estado=Producto.Estado.ACTIVO)),
                inactivos=Count('id', filter=Q(estado=Producto.Estado.INACTIVO)),
                stock_total=Coalesce(Sum('stock'), Value(0)),
                valor_inventario=Coalesce(
                    Sum(
                        F('precio') * F('stock'),
                        output_field=DecimalField(max_digits=14, decimal_places=2),
                    ),
                    Value(Decimal('0.00')),
                ),
            )
            .order_by('-total_productos', 'categoria')
        )

        por_categoria = [
            {
                'categoria': item['categoria'],
                'total_productos': item['total_productos'],
                'activos': item['activos'],
                'inactivos': item['inactivos'],
                'stock_total': item['stock_total'],
                'valor_inventario': float(item['valor_inventario']),
            }
            for item in por_categoria_qs
        ]

        stock_bajo_qs = productos.filter(
            estado=Producto.Estado.ACTIVO,
            stock__lte=5,
        ).order_by('stock', 'nombre')

        stock_bajo = ProductoSerializer(stock_bajo_qs, many=True).data

        return Response(
            {
                'resumen': {
                    'total_productos': totales['total_productos'],
                    'activos': totales['activos'],
                    'inactivos': totales['inactivos'],
                    'stock_total': totales['stock_total'],
                    'valor_inventario_total': float(totales['valor_inventario_total']),
                },
                'por_categoria': por_categoria,
                'stock_bajo': stock_bajo,
            }
        )