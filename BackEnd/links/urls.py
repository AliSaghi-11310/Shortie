from django.urls import include, path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import UserRegisterGenerics , ShortLinksGenerics , ShortLinksGenericsCreate , ShortLinksGenericDetailAPIView , redirect_short_link , UserProfileGenerics
urlpatterns = [
    path('auth/login/',TokenObtainPairView.as_view(),name='token_obtain_pair' ),
    path('auth/refresh/',TokenRefreshView.as_view(),name='token_refresh' ),
    path('auth/register/',UserRegisterGenerics.as_view(),name='user_register' ),
    path('links/',ShortLinksGenerics.as_view(),name='short_links' ),
    path(
        'links/<int:pk>/',
        ShortLinksGenericDetailAPIView.as_view(),
        name='short_link_detail'
    ),

    path(
        '<str:short_code>/',
        redirect_short_link,
        name='redirect_short_link'
    ),
path(
    "auth/profile/",
    UserProfileGenerics.as_view(),
    name="user_profile",
),

]