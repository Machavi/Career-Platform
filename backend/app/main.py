from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.routes import auth, cv, chat, jobs, courses, pdf

app = FastAPI(
    title='Career Platform API',
    version='1.0.0',
    docs_url='/docs',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(pdf.router, prefix="/api/v1/pdf", tags=["pdf"])
app.include_router(auth.router, prefix='/api/v1/auth', tags=['auth'])
app.include_router(cv.router, prefix='/api/v1/cv', tags=['cv'])
app.include_router(chat.router, prefix='/api/v1/chat', tags=['chat'])
app.include_router(jobs.router, prefix='/api/v1/jobs', tags=['jobs'])
app.include_router(courses.router, prefix='/api/v1/courses', tags=['courses'])

@app.get('/health')
def health_check():
    return {'status': 'ok'}
