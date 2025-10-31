
# from django.db.models.signals import post_save
# from django.dispatch import receiver
# from django.contrib.auth import get_user_model
# from .models import DonorProfile

# User = get_user_model()

# @receiver(post_save, sender=User)
# def create_donor_profile(sender, instance, created, **kwargs):
#     # Fix: Use user_type instead of role
#     if created and instance.user_type == "donor":
#         DonorProfile.objects.get_or_create(user=instance)