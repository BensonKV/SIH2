# Firebase service for database operations
import firebase_admin
from firebase_admin import credentials, firestore
from typing import List, Optional, Dict, Any
from datetime import datetime
import os

from ..models.farmer import FarmerProfile, FarmerProfileCreate, FarmerProfileUpdate
from ..core.config import settings

class FirebaseService:
    def __init__(self):
        if not firebase_admin._apps:
            # Initialize Firebase Admin SDK
            if settings.FIREBASE_CREDENTIALS_PATH and os.path.exists(settings.FIREBASE_CREDENTIALS_PATH):
                cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
                firebase_admin.initialize_app(cred)
            else:
                # Use default credentials (for production deployment)
                firebase_admin.initialize_app()
        
        self.db = firestore.client()
        self.collection_name = "farmers"

    def _convert_timestamp(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Convert Firestore timestamps to datetime objects"""
        if 'created_at' in data and hasattr(data['created_at'], 'to_pydatetime'):
            data['created_at'] = data['created_at'].to_pydatetime()
        if 'updated_at' in data and hasattr(data['updated_at'], 'to_pydatetime'):
            data['updated_at'] = data['updated_at'].to_pydatetime()
        
        # Handle nested timestamp fields
        if 'weather_data' in data and data['weather_data']:
            if 'last_updated' in data['weather_data'] and hasattr(data['weather_data']['last_updated'], 'to_pydatetime'):
                data['weather_data']['last_updated'] = data['weather_data']['last_updated'].to_pydatetime()
        
        if 'soil_data' in data and data['soil_data']:
            if 'last_updated' in data['soil_data'] and hasattr(data['soil_data']['last_updated'], 'to_pydatetime'):
                data['soil_data']['last_updated'] = data['soil_data']['last_updated'].to_pydatetime()
        
        return data

    async def create_farmer(self, farmer_data: FarmerProfileCreate) -> str:
        """Create a new farmer profile"""
        try:
            doc_data = farmer_data.model_dump()
            doc_data['created_at'] = datetime.utcnow()
            doc_data['updated_at'] = datetime.utcnow()
            
            doc_ref = self.db.collection(self.collection_name).document()
            doc_ref.set(doc_data)
            
            return doc_ref.id
        except Exception as e:
            raise Exception(f"Error creating farmer profile: {str(e)}")

    async def get_farmer(self, farmer_id: str) -> Optional[FarmerProfile]:
        """Get a farmer profile by ID"""
        try:
            doc_ref = self.db.collection(self.collection_name).document(farmer_id)
            doc = doc_ref.get()
            
            if doc.exists:
                data = doc.to_dict()
                data['id'] = doc.id
                data = self._convert_timestamp(data)
                return FarmerProfile(**data)
            
            return None
        except Exception as e:
            raise Exception(f"Error fetching farmer profile: {str(e)}")

    async def get_all_farmers(self, limit: int = 100, offset: int = 0) -> List[FarmerProfile]:
        """Get all farmer profiles with pagination"""
        try:
            query = self.db.collection(self.collection_name).order_by('created_at', direction=firestore.Query.DESCENDING)
            
            if offset > 0:
                # Get the document to start after for pagination
                docs = query.limit(offset).stream()
                last_doc = None
                for doc in docs:
                    last_doc = doc
                if last_doc:
                    query = query.start_after(last_doc)
            
            docs = query.limit(limit).stream()
            
            farmers = []
            for doc in docs:
                data = doc.to_dict()
                data['id'] = doc.id
                data = self._convert_timestamp(data)
                farmers.append(FarmerProfile(**data))
            
            return farmers
        except Exception as e:
            raise Exception(f"Error fetching farmer profiles: {str(e)}")

    async def update_farmer(self, farmer_id: str, update_data: FarmerProfileUpdate) -> bool:
        """Update a farmer profile"""
        try:
            doc_ref = self.db.collection(self.collection_name).document(farmer_id)
            
            # Check if document exists
            if not doc_ref.get().exists:
                return False
            
            update_dict = update_data.model_dump(exclude_unset=True)
            update_dict['updated_at'] = datetime.utcnow()
            
            doc_ref.update(update_dict)
            return True
        except Exception as e:
            raise Exception(f"Error updating farmer profile: {str(e)}")

    async def delete_farmer(self, farmer_id: str) -> bool:
        """Delete a farmer profile"""
        try:
            doc_ref = self.db.collection(self.collection_name).document(farmer_id)
            
            # Check if document exists
            if not doc_ref.get().exists:
                return False
            
            doc_ref.delete()
            return True
        except Exception as e:
            raise Exception(f"Error deleting farmer profile: {str(e)}")

    async def get_farmers_count(self) -> int:
        """Get total count of farmer profiles"""
        try:
            docs = self.db.collection(self.collection_name).stream()
            return len(list(docs))
        except Exception as e:
            raise Exception(f"Error counting farmer profiles: {str(e)}")

# Singleton instance
firebase_service = FirebaseService()
