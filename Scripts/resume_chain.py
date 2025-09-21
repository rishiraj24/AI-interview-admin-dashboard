import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyMuPDFLoader, TextLoader
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import ChatPromptTemplate
from langchain.chains import LLMChain
from schema import ResumeAnalysisOutput
import json

# Load environment variables
load_dotenv()

def get_llm():
    """Initialize and return the LLM with proper error handling"""
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY environment variable is not set. Please add it to your .env file.")
    
    os.environ["GOOGLE_API_KEY"] = api_key
    llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", temperature=0.4)
    return llm.with_structured_output(ResumeAnalysisOutput)

# Prompt template
prompt_template = ChatPromptTemplate.from_template("""
You are an AI assistant that analyzes resumes against job descriptions. Extract and analyze the following information from the resume and compare it with the job description requirements.

Your task is to:
1. Extract personal information (name, email, location) from the resume
2. Identify skills mentioned in both the resume and job description (matching skills)
3. Identify skills required in the job description but missing from the resume (missing skills) - IMPORTANT: Pay attention to "and/or" logic in requirements
4. Identify the top 3-5 strongest overlapping skills between resume and JD
5. Provide a brief summary of the candidate's profile and fit for the role
6. Score the candidate on 5 creative aspects (0-100 scale)

IMPORTANT: Be very thorough when scanning for skills. Look for:
- Programming languages (Python, JavaScript, etc.)
- Frameworks and libraries (PyTorch, TensorFlow, LangChain, etc.)
- Cloud platforms (AWS, GCP, Azure, etc.)
- Tools and technologies (Git, Docker, APIs, etc.)
- Databases (SQL, MongoDB, etc.)
- Any technical terms mentioned in projects, experience, or skills sections

CRITICAL: When identifying missing skills, understand "and/or" logic:
- If JD says "Python AND Java" - both are required
- If JD says "AWS OR GCP OR Azure" - only one cloud platform needed
- If JD says "LLMs (GPT, Gemini) and/or generative models (GANs, VAEs)" - either LLMs OR generative models is sufficient

Resume:
{resume}

Job Description:
{jd}

Scoring Guidelines (0-100): be specific and detailed try to be as specific as possible 
- technical_skills_score: Depth of technical skills, certifications, tools mastery, programming languages can be based on number of relevant technologies, certifications, and depth of knowledge skills matched with the job description
- experience_relevance_score: How directly relevant their past roles and projects are to this job
- career_progression_score: Growth trajectory, promotions, leadership roles, increasing responsibilities
- additional_skills_score: Bonus skills that add value to the role 
- innovation_score: Unique projects, problem-solving examples, creative achievements, patents, publications

IMPORTANT: Focus on providing accurate individual scores for each dimension. The overall match score will be automatically calculated as the average of these five scores.

Be thorough in identifying skills and evaluate each scoring dimension carefully based on what you can infer from the resume content. Scan the ENTIRE resume for any technical terms, tools, or skills mentioned anywhere.
""")

# Load Resume PDF
def load_resume(path):
    loader = PyMuPDFLoader(path)
    docs = loader.load()
    return "\n".join([doc.page_content for doc in docs])

# Load Job Description
def load_jd(path):
    loader = TextLoader(path)
    docs = loader.load()
    return docs[0].page_content

# Analyze Resume
def analyze_resume(resume_file, jd_file):
    try:
        # Initialize LLM and chain inside the function
        llmstructure = get_llm()
        chain = prompt_template | llmstructure
        
        resume_text = load_resume(resume_file)
        jd_text = load_jd(jd_file)
        result = chain.invoke({"resume": resume_text, "jd": jd_text})
        
        # Calculate overall score as average of the five component scores
        if hasattr(result, 'score_breakdown'):
            score_breakdown = result.score_breakdown
            individual_scores = [
                score_breakdown.technical_skills_score,
                score_breakdown.experience_relevance_score,
                score_breakdown.career_progression_score,
                score_breakdown.additional_skills_score,
                score_breakdown.innovation_score
            ]
            calculated_overall_score = round(sum(individual_scores) / len(individual_scores))
            
            # Update the overall score with calculated average
            result.overall_score = calculated_overall_score
        
        return result
    except Exception as e:
        # Calculate average for mock response too
        mock_scores = [70, 65, 75, 60, 55]
        mock_average = round(sum(mock_scores) / len(mock_scores))
        
        # Return a mock response if API is not available
        return {
            "personal_info": {"name": "Candidate", "email": "candidate@example.com", "location": "Unknown"},
            "matching_skills": ["Communication", "Problem Solving", "Leadership"],
            "missing_skills": ["Domain Specific Skills", "Technical Certifications"],
            "top_overlapping_skills": ["Communication", "Problem Solving"],
            "candidate_summary": f"Candidate profile requires manual review. API analysis unavailable: {str(e)[:100]}",
            "overall_score": mock_average,  # Use calculated average
            "score_breakdown": {
                "technical_skills_score": 70,
                "experience_relevance_score": 65,
                "career_progression_score": 75,
                "additional_skills_score": 60,
                "innovation_score": 55
            },
            "recommendations": "Please configure a valid GOOGLE_API_KEY for detailed AI analysis. Contact admin for API setup."
        }

if __name__ == "__main__":
    import sys
    import json
    
    if len(sys.argv) != 3:
        print(json.dumps({"error": "Invalid arguments. Expected: resume_file jd_file"}), flush=True)
        sys.exit(1)
    
    resume_file = sys.argv[1]
    jd_file = sys.argv[2]
    
    try:
        result = analyze_resume(resume_file, jd_file)
        print(json.dumps(result.dict() if hasattr(result, 'dict') else result), flush=True)
    except Exception as e:
        # Fallback response in case of any error
        fallback = {
            "personal_info": {"name": "Unknown Candidate", "email": "unknown@example.com", "location": "Unknown"},
            "matching_skills": ["General Skills"],
            "missing_skills": ["Specific Requirements"],
            "top_overlapping_skills": ["General Skills"],
            "candidate_summary": f"Resume analysis failed: {str(e)[:100]}. Manual review required.",
            "overall_score": 60,
            "score_breakdown": {
                "technical_skills_score": 60,
                "experience_relevance_score": 60,
                "career_progression_score": 60,
                "additional_skills_score": 60,
                "innovation_score": 60
            },
            "recommendations": "Manual review required due to analysis error"
        }
        print(json.dumps(fallback), flush=True)
