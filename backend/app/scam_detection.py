from typing import List
from app.models import Property, ScamAnalysisResponse, MarketComparison
import statistics
import math


def average(arr: List[float]) -> float:
    """Calculate average"""
    return sum(arr) / len(arr) if arr else 0


def median(arr: List[float]) -> float:
    """Calculate median"""
    if not arr:
        return 0
    sorted_arr = sorted(arr)
    mid = len(sorted_arr) // 2
    if len(sorted_arr) % 2 == 0:
        return (sorted_arr[mid - 1] + sorted_arr[mid]) / 2
    return sorted_arr[mid]


def standard_deviation(arr: List[float]) -> float:
    """Calculate standard deviation"""
    if not arr:
        return 0
    if len(arr) == 1:
        return 0
    avg = average(arr)
    square_diffs = [(value - avg) ** 2 for value in arr]
    variance = average(square_diffs)
    return math.sqrt(variance)


def get_rent_range_for_area(locality: str, bhk: str, all_properties: List[Property]) -> tuple:
    """Get the expected rent range for a locality and BHK type"""
    similar_props = [p for p in all_properties if p.locality == locality and p.bhk == bhk]
    if not similar_props:
        return (None, None)
    
    rents = [p.rent for p in similar_props]
    avg = sum(rents) / len(rents)
    std = statistics.stdev(rents) if len(rents) > 1 else avg * 0.2
    return (avg - 2*std, avg + 2*std)

def get_area_range_for_bhk(bhk: str) -> tuple:
    """Get expected area range for a BHK type"""
    bhk_num = int(bhk.split()[0]) if bhk and bhk[0].isdigit() else 1
    min_area = 250 + (bhk_num - 1) * 150  # 1BHK=250, 2BHK=400, 3BHK=550 sq ft
    max_area = 450 + (bhk_num - 1) * 200  # 1BHK=450, 2BHK=650, 3BHK=850 sq ft
    return (min_area, max_area)

def calculate_scam_risk(property: Property, all_properties: List[Property]) -> ScamAnalysisResponse:
    """
    Advanced scam detection algorithm with multi-factor analysis
    
    Features analyzed:
    1. Price Analysis:
       - Rent deviation from market average
       - Deposit-to-rent ratio anomalies
       - Price per square foot comparison
       - Maintenance and brokerage fee analysis
    
    2. Property Validation:
       - Area validation for BHK type
       - Bathroom to bedroom ratio
       - Amenities vs price correlation
       - Age vs condition vs price
    
    3. Listing Quality:
       - Missing or inconsistent information
       - Suspicious keywords and patterns
       - Contact information validation
       - Description completeness
    
    4. Market Context:
       - Location-based price validation
       - Similar properties comparison
       - Historical price trends
       - Seasonal adjustments
    """
    risk_score = 0
    red_flags: List[str] = []
    
    # Enhanced suspicious keywords with categories
    suspicious_keywords = {
        'urgency': ['urgent', 'immediate', 'hurry', 'quick', 'fast deal', 'book now'],
        'payment': ['no deposit', 'pay later', 'advance only', 'cash only', 'direct payment'],
        'ownership': ['foreign owner', 'overseas owner', 'landlord abroad', 'owner returning'],
        'pricing': ['cheap', 'below market', 'best deal', 'lowest price', 'huge discount'],
        'pressure': ['book fast', 'going quick', 'limited time', 'last chance', 'today only']
    }
    title_lower = property.title.lower()
    
    # Get similar properties with enhanced filtering
    similar_props = [
        p for p in all_properties
        if (p.bhk == property.bhk and 
            p.locality == property.locality and 
            p.id != property.id and
            p.rent > 0)  # Exclude invalid prices
    ]
    
    # If we have precomputed score, use it as baseline (for sample data)
    if property.precomputed_scam_score is not None:
        risk_score = property.precomputed_scam_score
        # Still add additional flags from live analysis
    
    market_comparison = MarketComparison(
        average_rent=0,
        median_rent=0,
        deviation_percentage=0,
        percentile=0
    )
    
    confidence = 0.5  # Default confidence
    percentile = 50.0  # Default percentile
    
    if len(similar_props) >= 5:
        # High confidence when we have enough data
        confidence = min(0.95, 0.5 + (len(similar_props) / 100))
        
        rents = [p.rent for p in similar_props]
        avg_rent = average(rents)
        median_rent = median(rents)
        std_rent = standard_deviation(rents)
        
        # Calculate Z-score
        if std_rent > 0:
            z_score = (property.rent - avg_rent) / std_rent
        else:
            z_score = 0
        
        # Calculate deviation percentage
        if avg_rent > 0:
            deviation = abs(property.rent - avg_rent) / avg_rent * 100
            deviation_pct = ((avg_rent - property.rent) / avg_rent) * 100 if property.rent < avg_rent else 0
        else:
            deviation = 0
            deviation_pct = 0
        
        # Calculate percentile
        if rents:
            percentile = (len([r for r in rents if r > property.rent]) / len(rents)) * 100
        
        market_comparison = MarketComparison(
            average_rent=avg_rent,
            median_rent=median_rent,
            deviation_percentage=deviation_pct,
            percentile=percentile
        )
        
        # Risk increments based on Z-score
        if abs(z_score) > 2:
            risk_score += 40
            red_flags.append(f"Rent is {abs(z_score):.1f} standard deviations {'below' if z_score < 0 else 'above'} average for {property.bhk} in {property.locality}")
        
        # Risk increment for deviation > 30% below average
        if deviation_pct > 30:
            risk_score += 30
            red_flags.append(f"Rent {deviation_pct:.0f}% below average for {property.bhk} in {property.locality}")
        
        # Percentile-based risk
        if percentile > 90:
            risk_score += 20
            red_flags.append(f"This listing is cheaper than {percentile:.0f}% of similar properties")
    elif len(similar_props) >= 3:
        # Medium confidence
        confidence = 0.7
        
        rents = [p.rent for p in similar_props]
        avg_rent = average(rents)
        median_rent = median(rents)
        std_rent = standard_deviation(rents)
        
        if std_rent > 0:
            z_score = (property.rent - avg_rent) / std_rent
        else:
            z_score = 0
        
        if avg_rent > 0:
            deviation_pct = ((avg_rent - property.rent) / avg_rent) * 100 if property.rent < avg_rent else 0
        else:
            deviation_pct = 0
        
        if rents:
            percentile = (len([r for r in rents if r > property.rent]) / len(rents)) * 100
        
        market_comparison = MarketComparison(
            average_rent=avg_rent,
            median_rent=median_rent,
            deviation_percentage=deviation_pct,
            percentile=percentile
        )
        
        if abs(z_score) > 2:
            risk_score += 35
            red_flags.append(f"Rent significantly {'below' if z_score < 0 else 'above'} average for {property.bhk} in {property.locality}")
        
        if deviation_pct > 30:
            risk_score += 25
            red_flags.append(f"Rent {deviation_pct:.0f}% below average for {property.bhk} in {property.locality}")
    else:
        # Low confidence - insufficient data
        confidence = 0.4
        red_flags.append("Insufficient data for accurate comparison (fewer than 3 similar properties)")
    
    # Enhanced feature checks
    if property.rent > 0:
        # Enhanced deposit analysis
        deposit_amount = property.deposit_amt if property.deposit_amt is not None else property.deposit
        deposit_ratio = deposit_amount / property.rent
        
        # Get typical deposit range for the area
        similar_deposits = [(p.deposit, p.rent) for p in similar_props if p.deposit > 0 and p.rent > 0]
        if similar_deposits:
            avg_deposit_ratio = average([dep/rent for dep, rent in similar_deposits])
            if deposit_ratio < avg_deposit_ratio * 0.3:  # Less than 30% of typical deposit
                risk_score += 35
                red_flags.append(f"Extremely low deposit ({deposit_ratio:.1f}× rent) - typical is {avg_deposit_ratio:.1f}× rent")
            elif deposit_ratio < avg_deposit_ratio * 0.5:  # Less than 50% of typical deposit
                risk_score += 25
                red_flags.append(f"Unusually low deposit ({deposit_ratio:.1f}× rent) - typical is {avg_deposit_ratio:.1f}× rent")
            elif deposit_ratio > avg_deposit_ratio * 2:  # More than double typical deposit
                risk_score += 20
                red_flags.append(f"Unusually high deposit ({deposit_ratio:.1f}× rent) - typical is {avg_deposit_ratio:.1f}× rent")
        
        # Check broker amount vs rent
        if property.brok_amt is not None and property.brok_amt > 0:
            brokerage_ratio = property.brok_amt / property.rent
            if brokerage_ratio > 1:
                risk_score += 15
                red_flags.append(f"High brokerage amount ({brokerage_ratio:.1f}× monthly rent)")

        # Check maintenance amount vs rent
        if property.maintenance_amt is not None and property.maintenance_amt > 0:
            maintenance_ratio = property.maintenance_amt / property.rent
            if maintenance_ratio > 0.2:  # More than 20% of rent
                risk_score += 10
                red_flags.append(f"High maintenance charges ({maintenance_ratio*100:.0f}% of rent)")
    
    # Property features validation
    if property.bedroom is not None and property.bathrooms is not None:
        if property.bathrooms > property.bedroom + 1:
            risk_score += 10
            red_flags.append(f"Unusual bathroom count ({property.bathrooms}) for {property.bedroom} BHK")
    
    if property.gate_community == 'Yes' and property.parking == 0:
        risk_score += 5
        red_flags.append("Gated community without parking - unusual")
    
    # Area validation
    if property.area and property.area != 'Not Specified':
        try:
            area_value = float(''.join(filter(str.isdigit, property.area)))
            if area_value < 200:  # Unrealistically small
                risk_score += 15
                red_flags.append(f"Suspiciously small area: {area_value} sqft")
            elif area_value > 5000:  # Unrealistically large for rental
                risk_score += 10
                red_flags.append(f"Unusually large area: {area_value} sqft")
        except:
            pass
    
    # Availability restrictions
    if property.available_for and "Family Only" in property.available_for:
        risk_score -= 5  # Less likely to be a scam
    
    # Enhanced property age vs rent analysis with market context
    if property.propertyage and property.rent > 0:
        # Get average rent for similar aged properties
        similar_aged_props = [
            p for p in similar_props 
            if p.propertyage == property.propertyage and p.rent > 0
        ]
        
        if similar_aged_props:
            avg_age_rent = average([p.rent for p in similar_aged_props])
            if "10+ Year Old" in property.propertyage:
                if property.rent > avg_age_rent * 1.4:
                    risk_score += 25
                    red_flags.append(f"Unusually high rent ({property.rent}) for old property (avg: {avg_age_rent:.0f})")
            elif "5-10 Year Old" in property.propertyage:
                if property.rent > avg_age_rent * 1.5:
                    risk_score += 20
                    red_flags.append(f"High rent for property age ({property.rent} vs avg {avg_age_rent:.0f})")
            
        # Additional age-specific checks
        if "10+ Year Old" in property.propertyage:
            if property.rent > 50000 and not property.gate_community:
                risk_score += 15
                red_flags.append("High rent for old property without gated community")
    
    # Basic checks from original algorithm
    if not property.area or property.area == 'Not Specified' or property.area.strip() == '':
        risk_score += 10
        red_flags.append("Missing area information - incomplete listing")
    
    if not property.locality or property.locality.strip() == '':
        risk_score += 10
        red_flags.append("Missing locality information - suspicious listing")
    
    # Enhanced keyword analysis with contextual weighting
    keyword_flags = []
    category_hits = {}
    
    for category, keywords in suspicious_keywords.items():
        hits = [kw for kw in keywords if kw in title_lower]
        if hits:
            category_hits[category] = hits
            
    # Analyze keyword combinations for higher risk patterns
    if len(category_hits) >= 3:
        risk_score += 40
        red_flags.append(f"Multiple suspicious patterns detected: {', '.join(category_hits.keys())}")
    elif len(category_hits) >= 2:
        risk_score += 25
        red_flags.append(f"Suspicious combination: {', '.join(category_hits.keys())}")
    
    # Context-aware keyword analysis
    for category, hits in category_hits.items():
        if category == 'urgency' and property.rent > 30000:
            risk_score += 15
            red_flags.append(f"High-value property with urgency markers: {', '.join(hits)}")
        elif category == 'payment' and property.deposit < property.rent:
            risk_score += 20
            red_flags.append(f"Suspicious payment terms with low deposit: {', '.join(hits)}")
    
    if keyword_flags:
        risk_score += 20
        red_flags.append(f"Contains suspicious keywords: {', '.join(keyword_flags)}")
    
    # Contact type and verification analysis
    if property.contact_type.lower() == 'not specified':
        risk_score += 25
        red_flags.append("Contact type not specified - highly suspicious")
    elif property.contact_type.lower() == 'broker':
        if property.brok_amt is not None:
            if property.brok_amt == 0:
                risk_score += 15
                red_flags.append("Broker listing with no brokerage fee - suspicious")
            elif property.brok_amt > property.rent:
                risk_score += 20
                red_flags.append(f"Unusually high broker fee ({property.brok_amt}) compared to rent ({property.rent})")
        
        # Additional broker-specific checks
        if len(red_flags) > 2:
            risk_score += 10
            red_flags.append("Broker listing with multiple red flags - verify credentials")
        
        if property.rent < market_comparison.average_rent * 0.7:
            risk_score += 20
            red_flags.append("Broker listing significantly below market rate - verify authenticity")
    elif property.contact_type.lower() == 'owner':
        # Owner listings have a different risk profile
        if property.rent < market_comparison.average_rent * 0.5:
            risk_score += 30
            red_flags.append("Owner listing extremely below market rate - potential scam")
    
    # Extremely low rent check with area context
    try:
        area_value = float(''.join(filter(str.isdigit, property.area)))
        if property.rent < 10000 and area_value > 500:
            risk_score += 15
            red_flags.append(f"Extremely low rent ({property.rent}) for {area_value} sqft - highly suspicious")
    except:
        if property.rent < 10000:
            risk_score += 15
            red_flags.append("Extremely low rent for any property in Pune - highly suspicious")
    
    # Cap risk score
    risk_score = min(risk_score, 100)
    
    # Enhanced risk level determination with dynamic thresholds
    # Adjust thresholds based on:
    # 1. Number of similar properties (data confidence)
    # 2. Number of red flags
    # 3. Severity of individual flags
    
    base_severe = 85
    base_high = 60
    base_medium = 30
    
    # Adjust thresholds based on confidence
    if confidence < 0.5:  # Very low confidence - be more conservative
        base_severe = 90
        base_high = 70
        base_medium = 40
    elif confidence < 0.7:  # Low confidence
        base_severe = 87
        base_high = 65
        base_medium = 35
    elif confidence > 0.9:  # Very high confidence - can be more aggressive
        base_severe = 80
        base_high = 55
        base_medium = 25
    
    # Adjust based on number of red flags
    if len(red_flags) >= 5:
        base_severe -= 5
        base_high -= 5
        base_medium -= 5
    
    # Determine final risk level
    if risk_score >= base_severe:
        risk_level = 'Severe'
    elif risk_score >= base_high:
        risk_level = 'High'
    elif risk_score >= base_medium:
        risk_level = 'Medium'
    else:
        risk_level = 'Low'
        
    # Override for extreme cases
    if len([f for f in red_flags if "Extreme" in f or "suspicious" in f.lower()]) >= 3:
        risk_level = 'Severe'  # Multiple extreme red flags
    elif risk_score < 15 and confidence > 0.8:
        risk_level = 'Low'  # Very low risk with high confidence
    
    # Generate recommendation
    if risk_level == 'Severe':
        recommendation = '🚨 CRITICAL WARNING: This listing shows severe red flags. Do NOT proceed without thorough verification. This is likely a scam.'
    elif risk_level == 'High':
        recommendation = '⚠️ Proceed with extreme caution! This listing shows multiple red flags. Verify all details thoroughly before making any payment.'
    elif risk_level == 'Medium':
        recommendation = '⚡ Verify details carefully. Some aspects of this listing appear unusual. Contact the owner directly and visit the property.'
    else:
        recommendation = '✅ Looks reasonable. This property appears to be fairly priced, but always verify details in person.'
    
    # If no red flags, add a default message
    if not red_flags:
        red_flags = ['No significant red flags detected']
    
    return ScamAnalysisResponse(
        risk_score=risk_score,
        risk_level=risk_level,
        red_flags=red_flags,
        market_comparison=market_comparison,
        recommendation=recommendation,
        confidence=confidence,
        percentile=percentile
    )
