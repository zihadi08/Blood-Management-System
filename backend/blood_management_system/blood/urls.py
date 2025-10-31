from django.urls import path
from . import views

urlpatterns = [
    # Blood Banks
    path('blood-banks/', views.BloodBankListView.as_view(), name='blood-bank-list'),
    path('blood-banks/<int:pk>/', views.BloodBankDetailView.as_view(), name='blood-bank-detail'),
    
    # Blood Inventory
    path('inventory/', views.BloodInventoryListView.as_view(), name='blood-inventory'),
    
    # Blood Requests
    path('blood-requests/', views.BloodRequestListView.as_view(), name='blood-request-list'),
    path('blood-requests/<int:pk>/', views.BloodRequestDetailView.as_view(), name='blood-request-detail'),
    path('blood-requests/<int:request_id>/approve-reject/', views.approve_reject_blood_request, name='approve-reject-request'),
    
    # Donations
    path('donations/', views.DonationListView.as_view(), name='donation-list'),
    path('donations/<int:pk>/', views.DonationDetailView.as_view(), name='donation-detail'),
    path('donations/<int:donation_id>/approve-reject/', views.approve_reject_donation, name='approve-reject-donation'),
    
    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
]