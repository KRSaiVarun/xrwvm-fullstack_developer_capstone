from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static

# React application entry point
react_app = TemplateView.as_view(template_name='index.html')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Dealership homepage
    path('', TemplateView.as_view(template_name='Home.html'), name='home'),

    # Static information pages
    path(
        'about/', TemplateView.as_view(template_name='About.html'),
        name='about'
    ),
    path(
        'contact/', TemplateView.as_view(template_name='Contact.html'),
        name='contact'
    ),

    # React application routes
    path('dealers', react_app, name='dealers'),
    path('dealers/', react_app),
    path('dealer/<int:dealer_id>', react_app, name='dealer'),
    path('dealer/<int:dealer_id>/', react_app),
    path('postreview/<int:dealer_id>', react_app, name='postreview'),
    path('postreview/<int:dealer_id>/', react_app),
    path('login', react_app, name='login_page'),
    path('login/', react_app),
    path('register', react_app, name='register_page'),
    path('register/', react_app),

    # Django API routes
    path('djangoapp/', include('djangoapp.urls')),
]
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
