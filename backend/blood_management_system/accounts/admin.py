from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, DonorProfile

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'user_type', 'is_staff')
    list_filter = ('user_type', 'is_staff', 'is_superuser')
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('user_type', 'phone', 'address', 'city')}),
    )

@admin.register(DonorProfile)
class DonorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'blood_group', 'gender', 'is_available', 'last_donation_date')
    list_filter = ('blood_group', 'gender', 'is_available')
    search_fields = ('user__username', 'user__first_name', 'user__last_name')