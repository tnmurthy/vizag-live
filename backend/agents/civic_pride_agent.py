from typing import List, Dict, Optional
from pydantic import BaseModel

class ODOPItem(BaseModel):
    id: str
    product_name: str
    category: str
    description: str
    image_url: Optional[str]
    buy_url: Optional[str]

class BudgetItem(BaseModel):
    category: str
    allocation_cr: float
    percentage: float

class ODOPAgent:
    def get_district_product(self, area_id: str) -> Optional[ODOPItem]:
        # Simulated logic - in real app query odop_data table
        # Seeded data for Visakhapatnam and Siddipet
        products = {
            "Visakhapatnam": ODOPItem(
                id="1", 
                product_name="Etikoppaka Toys", 
                category="Handicrafts", 
                description="GI-tagged traditional lacquerware toys made from soft wood and natural dyes.",
                buy_url="https://lepakshihandicrafts.gov.in"
            ),
            "Siddipet": ODOPItem(
                id="2", 
                product_name="Gollabhama Sarees", 
                category="Textiles", 
                description="GI-tagged traditional handloom sarees featuring the milkmaid motif.",
                buy_url="https://tshandloom.com"
            )
        }
        # In real app, we'd lookup by area_id. For demo, we match by simple name logic if passed.
        return products.get("Visakhapatnam") # Default for stub

class BudgetAgent:
    def get_budget_breakdown(self, area_id: Optional[str] = None) -> List[BudgetItem]:
        """No budget source is connected, so this returns nothing. It used to
        return a simulated allocation (VL-TL45)."""
        return []

