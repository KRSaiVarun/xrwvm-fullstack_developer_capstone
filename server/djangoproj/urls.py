
from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # Home page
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

    # Django application routes
    path('djangoapp/', include('djangoapp.urls')),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.STATIC_URL,
        document_root=settings.STATIC_ROOT
    )
