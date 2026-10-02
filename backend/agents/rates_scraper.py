class RatesScraper:
    """
    Daily gold, silver and fuel rates for AP cities.

    No live source is connected yet, so this writes nothing. It used to write
    hard-coded base prices, nudged +/-1% by an MD5 hash of the date, into the
    gold_rates and fuel_prices tables as if they were the day's real prices
    (docs/DATA_STANDARDS.md, rule 1). The /pulse/rates/daily endpoint reads
    those tables; rows written by the old simulation must be removed
    separately.
    """

    def scrape_and_update_rates(self) -> int:
        """Return the number of rows written: always 0 until a source exists."""
        print("RatesScraper: no live rates source configured; writing nothing.")
        return 0
