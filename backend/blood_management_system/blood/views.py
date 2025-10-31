from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Count, Sum, Q
from django.contrib.auth import get_user_model
from .models import BloodBank, BloodInventory, BloodRequest, Donation
from .serializers import (
    BloodBankSerializer, BloodInventorySerializer,
    BloodRequestSerializer, BloodRequestCreateSerializer,
    DonationSerializer, DonationCreateSerializer,
    DashboardStatsSerializer
)
from accounts.models import DonorProfile

User = get_user_model()

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.user_type == 'admin'

class BloodBankListView(generics.ListCreateAPIView):
    queryset = BloodBank.objects.filter(is_active=True)
    serializer_class = BloodBankSerializer
    
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [permissions.IsAuthenticated()]
    
class BloodBankDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = BloodBank.objects.all()
    serializer_class = BloodBankSerializer
    permission_classes = [IsAdminUser]

class BloodInventoryListView(generics.ListAPIView):
    serializer_class = BloodInventorySerializer
    
    def get_queryset(self):
        blood_bank_id = self.request.query_params.get('blood_bank_id')
        if blood_bank_id:
            return BloodInventory.objects.filter(blood_bank_id=blood_bank_id)
        return BloodInventory.objects.all()

class BloodRequestListView(generics.ListCreateAPIView):
    serializer_class = BloodRequestSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'admin':
            return BloodRequest.objects.all().select_related('requester')
        return BloodRequest.objects.filter(requester=user).select_related('requester')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return BloodRequestCreateSerializer
        return BloodRequestSerializer
    
    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)

class BloodRequestDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BloodRequestSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'admin':
            return BloodRequest.objects.all()
        return BloodRequest.objects.filter(requester=user)

class DonationListView(generics.ListCreateAPIView):
    serializer_class = DonationSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'admin':
            return Donation.objects.all().select_related('donor__user', 'blood_bank')
        return Donation.objects.filter(donor=user.donor_profile).select_related('blood_bank')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return DonationCreateSerializer
        return DonationSerializer
    
    def perform_create(self, serializer):
        donor_profile = self.request.user.donor_profile
        serializer.save(donor=donor_profile, blood_group=donor_profile.blood_group)

class DonationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DonationSerializer
    permission_classes = [IsAdminUser]
    queryset = Donation.objects.all()

@api_view(['POST'])
@permission_classes([IsAdminUser])
def approve_reject_donation(request, donation_id):
    try:
        donation = Donation.objects.get(id=donation_id)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found'}, status=status.HTTP_404_NOT_FOUND)
    
    action = request.data.get('action')  # 'approve' or 'reject'
    notes = request.data.get('notes', '')
    
    if action == 'approve':
        donation.status = 'approved'
        donation.approved_by = request.user
        
        # Update inventory
        inventory, created = BloodInventory.objects.get_or_create(
            blood_bank=donation.blood_bank,
            blood_group=donation.blood_group,
            defaults={'units_available': donation.units_donated}
        )
        if not created:
            inventory.units_available += donation.units_donated
            inventory.save()
            
    elif action == 'reject':
        donation.status = 'rejected'
        donation.approved_by = request.user
    else:
        return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
    
    donation.notes = notes
    donation.save()
    
    return Response(DonationSerializer(donation).data)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def approve_reject_blood_request(request, request_id):
    try:
        blood_request = BloodRequest.objects.get(id=request_id)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'Blood request not found'}, status=status.HTTP_404_NOT_FOUND)
    
    action = request.data.get('action')  # 'approve' or 'reject'
    
    if action == 'approve':
        blood_request.status = 'approved'
        blood_request.approved_by = request.user
    elif action == 'reject':
        blood_request.status = 'rejected'
        blood_request.approved_by = request.user
    else:
        return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
    
    blood_request.save()
    return Response(BloodRequestSerializer(blood_request).data)

# @api_view(['GET'])
# @permission_classes([permissions.IsAuthenticated])
# def dashboard_stats(request):
#     user = request.user
    
#     if user.user_type == 'admin':
#         # Admin dashboard stats
#         total_donors = DonorProfile.objects.count()
#         total_blood_requests = BloodRequest.objects.count()
#         pending_requests = BloodRequest.objects.filter(status='pending').count()
#         total_donations = Donation.objects.count()
        
#         # Blood group statistics
#         blood_group_stats = {}
#         for blood_group in ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']:
#             total_units = BloodInventory.objects.filter(
#                 blood_group=blood_group
#             ).aggregate(total=Sum('units_available'))['total'] or 0
#             blood_group_stats[blood_group] = total_units
        
#         stats = {
#             'total_donors': total_donors,
#             'total_blood_requests': total_blood_requests,
#             'pending_requests': pending_requests,
#             'total_donations': total_donations,
#             'blood_group_stats': blood_group_stats
#         }
    
#     else:
#         # Donor dashboard stats
#         donor_profile = user.donor_profile
#         total_donations = Donation.objects.filter(donor=donor_profile).count()
#         completed_donations = Donation.objects.filter(donor=donor_profile, status='completed').count()
#         pending_donations = Donation.objects.filter(donor=donor_profile, status='pending').count()
        
#         # Available blood groups in inventory
#         blood_group_stats = {}
#         for blood_group in ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']:
#             total_units = BloodInventory.objects.filter(
#                 blood_group=blood_group
#             ).aggregate(total=Sum('units_available'))['total'] or 0
#             blood_group_stats[blood_group] = total_units
        
#         stats = {
#             'total_donations': total_donations,
#             'completed_donations': completed_donations,
#             'pending_donations': pending_donations,
#             'blood_group_stats': blood_group_stats,
#             'donor_info': {
#                 'blood_group': donor_profile.blood_group,
#                 'last_donation_date': donor_profile.last_donation_date,
#                 'is_available': donor_profile.is_available
#             }
#         }
    
#     # Use the serializer to validate and return data
#     serializer = DashboardStatsSerializer(stats)
#     return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    
    try:
        if user.user_type == 'admin':
            # ... admin stats code ...
            # Admin dashboard stats
            total_donors = DonorProfile.objects.count()
            total_blood_requests = BloodRequest.objects.count()
            pending_requests = BloodRequest.objects.filter(status='pending').count()
            total_donations = Donation.objects.count()
            
            # Blood group statistics
            blood_group_stats = {}
            for blood_group in ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']:
                total_units = BloodInventory.objects.filter(
                    blood_group=blood_group
                ).aggregate(total=Sum('units_available'))['total'] or 0
                blood_group_stats[blood_group] = total_units
            
            stats = {
                'total_donors': total_donors,
                'total_blood_requests': total_blood_requests,
                'pending_requests': pending_requests,
                'total_donations': total_donations,
                'blood_group_stats': blood_group_stats
            }
        
        else:
            # Donor dashboard stats
            try:
                donor_profile = user.donor_profile
            except DonorProfile.DoesNotExist:
                # Create a donor profile if it doesn't exist
                donor_profile = DonorProfile.objects.create(
                    user=user,
                    blood_group='',  # Set default or get from user data
                    gender='',       # Set default
                    is_available=True
                )
            
            total_donations = Donation.objects.filter(donor=donor_profile).count()
            completed_donations = Donation.objects.filter(donor=donor_profile, status='completed').count()
            pending_donations = Donation.objects.filter(donor=donor_profile, status='pending').count()
            
            # Available blood groups in inventory
            blood_group_stats = {}
            for blood_group in ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']:
                total_units = BloodInventory.objects.filter(
                    blood_group=blood_group
                ).aggregate(total=Sum('units_available'))['total'] or 0
                blood_group_stats[blood_group] = total_units
            
            stats = {
                'total_donations': total_donations,
                'completed_donations': completed_donations,
                'pending_donations': pending_donations,
                'blood_group_stats': blood_group_stats,
                'donor_info': {
                    'blood_group': donor_profile.blood_group or 'Not set',
                    'last_donation_date': donor_profile.last_donation_date,
                    'is_available': donor_profile.is_available
                }
            }
            
            serializer = DashboardStatsSerializer(stats)
        
        return Response(serializer.data)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)