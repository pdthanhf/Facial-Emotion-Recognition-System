import cloudinary
import cloudinary.uploader
from core.appConfig import CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET

cloudinary.config( 
    cloud_name = CLOUDINARY_CLOUD_NAME, 
    api_key = CLOUDINARY_API_KEY, 
    api_secret = CLOUDINARY_API_SECRET 
)

def upload_image_to_cloud(contents):
    res = cloudinary.uploader.upload(contents, folder="BangChung_NhaHang")
    return res.get("secure_url")