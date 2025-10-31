from django.contrib import admin
from .models import BloodBank, BloodInventory, BloodRequest, Donation

@admin.register(BloodBank)
class BloodBankAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'phone', 'is_active')
    list_filter = ('city', 'is_active')
    search_fields = ('name', 'city')

@admin.register(BloodInventory)
class BloodInventoryAdmin(admin.ModelAdmin):
    list_display = ('blood_bank', 'blood_group', 'units_available', 'last_updated')
    list_filter = ('blood_group', 'blood_bank')
    search_fields = ('blood_bank__name',)

@admin.register(BloodRequest)
class BloodRequestAdmin(admin.ModelAdmin):
    list_display = ('requester', 'blood_group', 'units_required', 'status', 'created_at')
    list_filter = ('blood_group', 'status', 'urgency')
    search_fields = ('requester__username', 'hospital_name')

@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ('donor', 'blood_bank', 'blood_group', 'status', 'donation_date')
    list_filter = ('blood_group', 'status', 'blood_bank')
    search_fields = ('donor__user__username', 'blood_bank__name')