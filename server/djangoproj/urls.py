
from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static

# React application entry point
react_app = TemplateView.as_view(template_name='index.html')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Dealership home page
    path(
        '',
        TemplateView.as_view(template_name='Home.html'),
        name='home'
    ),

    # About Us page
    path(
        'about/',
        TemplateView.as_view(template_name='About.html'),
        name='about'
    ),

    # Contact Us page
    path(
        'contact/',
        TemplateView.as_view(template_name='Contact.html'),
        name='contact'
    ),

    # React authentication pages
    path('login/', react_app, name='login_page'),
    path('register/', react_app, name='register_page'),

    # Django API routes
    path('djangoapp/', include('djangoapp.urls')),
]

# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
