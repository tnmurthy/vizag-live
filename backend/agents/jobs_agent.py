from typing import List, Dict
from pydantic import BaseModel

class JobPosting(BaseModel):
    id: str
    title: str
    company: str
    category: str
    salary: str
    location: str
    match_score: int

class JobsAgent:
    def get_matched_jobs(self, area_id: str, user_prefs: Dict) -> List[JobPosting]:
        """No job source is connected, so this returns nothing. It used to return
        fixed postings with match scores, one a made-up government post (VL-TL45)."""
        return []

