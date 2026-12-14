from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializer import UserRegisterSerializer , UserProfileSerializer , ShortLinksSerializer
from .models import ShortLinks
from django.shortcuts import get_object_or_404, redirect
from django.db.models import F
from .models import ShortLinks
# Create your views here.
class UserRegisterGenerics(generics.CreateAPIView):
    serializer_class = UserRegisterSerializer
    permission_classes = [AllowAny]

class UserProfileGenerics(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    def get_object(self):
        return self.request.user


class ShortLinksGenerics(generics.ListCreateAPIView):
    serializer_class = ShortLinksSerializer
    permission_classes = [IsAuthenticated]
    queryset = ShortLinks.objects.all()

    def get_queryset(self):
        return ShortLinks.objects.filter(
            user=self.request.user
        )
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
class ShortLinksGenericsCreate(generics.GenericAPIView):
    serializer_class = ShortLinksSerializer
    permission_classes = [IsAuthenticated]
    queryset = ShortLinks.objects.all()
    def get_queryset(self):
        return ShortLinks.objects.filter()


class ShortLinksGenericDetailAPIView(generics.RetrieveDestroyAPIView):
    serializer_class = ShortLinksSerializer
    permission_classes = [IsAuthenticated]
    queryset = ShortLinks.objects.all()
    def get_queryset(self):
        return ShortLinks.objects.filter(user=self.request.user)





def redirect_short_link(request, short_code):
    link = get_object_or_404(
        ShortLinks,
        short_code=short_code
    )

    ShortLinks.objects.filter(pk=link.pk).update(
        clicks=F('clicks') + 1
    )

    return redirect(link.original_url)