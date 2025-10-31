from rest_framework import serializers
from .models import BloodBank, BloodInventory, BloodRequest, Donation
from accounts.serializers import UserSerializer, DonorProfileSerializer

class BloodBankSerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodBank
        fields = '__all__'

class BloodInventorySerializer(serializers.ModelSerializer):
    blood_bank_name = serializers.CharField(source='blood_bank.name', read_only=True)
    
    class Meta:
        model = BloodInventory
        fields = '__all__'

class BloodRequestSerializer(serializers.ModelSerializer):
    requester_name = serializers.CharField(source='requester.get_full_name', read_only=True)
    requester_phone = serializers.CharField(source='requester.phone', read_only=True)
    
    class Meta:
        model = BloodRequest
        fields = '__all__'
        read_only_fields = ('requester', 'requested_date', 'approved_by', 'approved_date')

class BloodRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodRequest
        fields = ('blood_group', 'units_required', 'urgency', 'reason', 'hospital_name', 'needed_by')

class DonationSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source='donor.user.get_full_name', read_only=True)
    blood_bank_name = serializers.CharField(source='blood_bank.name', read_only=True)
    
    class Meta:
        model = Donation
        fields = '__all__'

class DonationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Donation
        fields = ('blood_bank', 'blood_group', 'units_donated', 'donation_date', 'notes')

class DashboardStatsSerializer(serializers.Serializer):
    # Common fields for both admin and donor
    blood_group_stats = serializers.DictField()
    
    # Admin-specific fields (make them optional)
    total_donors = serializers.IntegerField(required=False, allow_null=True)
    total_blood_requests = serializers.IntegerField(required=False, allow_null=True)
    pending_requests = serializers.IntegerField(required=False, allow_null=True)
    total_donations = serializers.IntegerField(required=False, allow_null=True)
    
    # Donor-specific fields (make them optional)
    completed_donations = serializers.IntegerField(required=False, allow_null=True)
    pending_donations = serializers.IntegerField(required=False, allow_null=True)
    donor_info = serializers.DictField(required=False, allow_null=True)