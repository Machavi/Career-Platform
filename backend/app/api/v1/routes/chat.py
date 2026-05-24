from fastapi import APIRouter
router = APIRouter()

@router.post('/')
async def chat():
    return {'message': 'chat route - coming soon'}
