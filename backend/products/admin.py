from django.contrib import admin
from .models import Producto


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'categoria', 'precio', 'stock', 'estado', 'fecha_registro')
    list_filter = ('estado', 'categoria')
    search_fields = ('nombre', 'categoria')