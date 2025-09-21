from pydantic import BaseModel, Field
from typing import List, Optional

class PersonalInfo(BaseModel):
    name: Optional[str] = Field(default=None, description="Candidate's full name")
    email: Optional[str] = Field(default=None, description="Candidate's email address")
    location: Optional[str] = Field(default=None, description="Candidate's location")

class ScoreBreakdown(BaseModel):
    technical_skills_score: int = Field(ge=0, le=100, description="Technical skills depth and relevance score")
    experience_relevance_score: int = Field(ge=0, le=100, description="Experience relevance to job role score")
    career_progression_score: int = Field(ge=0, le=100, description="Career growth and progression score")
    additional_skills_score: int = Field(ge=0, le=100, description="Bonus skills and certifications score")
    innovation_score: int = Field(ge=0, le=100, description="Innovation and unique achievements score")

class ResumeAnalysisOutput(BaseModel):
    personal_info: PersonalInfo = Field(description="Extracted personal information from resume")
    matching_skills: List[str] = Field(default=[], description="Skills found in both resume and job description")
    missing_skills: List[str] = Field(default=[], description="Skills required in JD but missing from resume")
    top_overlapping_skills: List[str] = Field(default=[], description="Top 3-5 strongest overlapping skills")
    candidate_summary: str = Field(description="Brief summary of candidate's profile and fit")
    overall_score: int = Field(ge=0, le=100, description="Overall candidate fit score")
    score_breakdown: ScoreBreakdown = Field(description="Detailed scoring breakdown")
    recommendations: Optional[str] = Field(default=None, description="Recommendations for improvement or next steps")
