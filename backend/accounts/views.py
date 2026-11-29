from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import (
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UsuarioSerializer,
)

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer


class UsuarioViewSet(viewsets.ModelViewSet):
    serializer_class = UsuarioSerializer

    def get_queryset(self):
        queryset = User.objects.all().order_by('-id')
        search = self.request.query_params.get('search', '').strip()
        is_active = self.request.query_params.get('is_active', '').strip().lower()

        if search:
            queryset = queryset.filter(
                Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
            )
        if is_active in ('true', 'false'):
            queryset = queryset.filter(is_active=(is_active == 'true'))

        return queryset

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        is_active_value = request.data.get('is_active')
        if instance.pk == request.user.pk and is_active_value in (False, 'false', 'False', 0, '0'):
            return Response(
                {'detail': 'No puedes desactivar tu propio usuario en sesión.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.pk == request.user.pk:
            return Response(
                {'detail': 'No puedes eliminar tu propio usuario en sesión.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['patch'], url_path='toggle-estado')
    def toggle_estado(self, request, pk=None):
        instance = self.get_object()
        if instance.pk == request.user.pk:
            return Response(
                {'detail': 'No puedes desactivar tu propio usuario en sesión.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        instance.is_active = not instance.is_active
        instance.save(update_fields=['is_active'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='me')
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)