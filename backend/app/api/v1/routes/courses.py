from fastapi import APIRouter
router = APIRouter()

@router.get('/')
async def list_courses():
    return {'message': 'courses route - coming soon'}
