# scripts/resume_parser.py
import sys
import json
from resume_chain import analyze_resume  # Your main analysis logic

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python resume_parser.py <resume_path> <jd_path>", file=sys.stderr)
        sys.exit(1)

    resume_path = sys.argv[1]
    jd_path = sys.argv[2]

    try:
        result = analyze_resume(resume_path, jd_path)

        # Calculate overall score as average of individual scores if not already calculated
        if isinstance(result, dict) and 'score_breakdown' in result:
            score_breakdown = result['score_breakdown']
            individual_scores = [
                score_breakdown.get('technical_skills_score', 0),
                score_breakdown.get('experience_relevance_score', 0),
                score_breakdown.get('career_progression_score', 0),
                score_breakdown.get('additional_skills_score', 0),
                score_breakdown.get('innovation_score', 0)
            ]
            calculated_average = round(sum(individual_scores) / len(individual_scores))
            result['overall_score'] = calculated_average
        elif hasattr(result, 'score_breakdown'):
            # For Pydantic models
            score_breakdown = result.score_breakdown
            individual_scores = [
                score_breakdown.technical_skills_score,
                score_breakdown.experience_relevance_score,
                score_breakdown.career_progression_score,
                score_breakdown.additional_skills_score,
                score_breakdown.innovation_score
            ]
            calculated_average = round(sum(individual_scores) / len(individual_scores))
            result.overall_score = calculated_average

        # If result is a dict, use directly
        if isinstance(result, dict):
            print(json.dumps(result, indent=2))
        else:
            # Assume it's a Pydantic model
            print(json.dumps(result.model_dump(), indent=2))

    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)
