from collections import Counter

from scipy.stats import chisquare

from app.schemas import ChiSquareCategoryStat, ChiSquareResponse
from app.taxonomy import TAXONOMY_BY_CODE


def compute_chi_square(
    category_codes: list[int],
    include_zero_categories: bool = False,
) -> ChiSquareResponse:
    counts = Counter(category_codes)
    total_n = len(category_codes)

    if include_zero_categories:
        target_codes = sorted(TAXONOMY_BY_CODE.keys())
    else:
        target_codes = sorted(counts.keys())

    if len(target_codes) < 2:
        raise ValueError(
            "Uji Chi-Square memerlukan minimal 2 kategori berbeda "
            "(atau aktifkan include_zero_categories=true untuk menguji seluruh 11 kategori)."
        )

    observed = [counts.get(code, 0) for code in target_codes]
    expected_n = total_n / len(target_codes)
    expected = [expected_n] * len(target_codes)

    stat_result = chisquare(f_obs=observed, f_exp=expected)
    chi_sq_value = round(float(stat_result.statistic), 4)
    p_value = round(float(stat_result.pvalue), 6)
    df = len(target_codes) - 1
    alpha = 0.05
    is_significant = p_value < alpha

    category_stats = [
        ChiSquareCategoryStat(
            category_code=code,
            main_category=TAXONOMY_BY_CODE[code].main_category,
            category_name=TAXONOMY_BY_CODE[code].category_name,
            observed_n=obs,
            expected_n=round(expected_n, 2),
            residual=round(obs - expected_n, 2),
        )
        for code, obs in zip(target_codes, observed)
    ]

    if is_significant:
        interpretation = (
            f"Terdapat perbedaan distribusi yang signifikan secara statistik antar kategori "
            f"(χ² = {chi_sq_value}, df = {df}, p = {p_value} < {alpha})."
        )
    else:
        interpretation = (
            f"Tidak terdapat perbedaan distribusi yang signifikan secara statistik antar kategori "
            f"(χ² = {chi_sq_value}, df = {df}, p = {p_value} >= {alpha})."
        )

    return ChiSquareResponse(
        total_n=total_n,
        categories=category_stats,
        chi_square=chi_sq_value,
        df=df,
        p_value=p_value,
        is_significant=is_significant,
        alpha=alpha,
        interpretation=interpretation,
    )
