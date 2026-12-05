"""
Match-run endpoint tests.

The AI pipeline (``matcher.run_match``) is mocked, so no OpenAI / Anthropic
keys are needed. These tests check what the router adds on top of the
pipeline: display names for both candidates in every returned suggestion.
"""

from unittest.mock import AsyncMock, patch

from bson import ObjectId

from app.repositories import suggestion_repo
from tests.conftest import VALID_FEMALE_PAYLOAD, VALID_MALE_PAYLOAD


async def _create_candidate(client, headers, payload) -> str:
    resp = await client.post("/api/v1/candidates", json=payload, headers=headers)
    assert resp.status_code == 201
    return resp.json()["id"]


async def test_match_run_returns_candidate_names(
    http_client, matchmaker_headers, mock_db
):
    male_id = await _create_candidate(http_client, matchmaker_headers, VALID_MALE_PAYLOAD)
    female_id = await _create_candidate(http_client, matchmaker_headers, VALID_FEMALE_PAYLOAD)

    # The router requires the requesting candidate to have embeddings.
    await mock_db["candidates"].update_one(
        {"_id": ObjectId(male_id)},
        {"$set": {"preferences_embedding": [0.1, 0.2, 0.3]}},
    )

    created = await http_client.post(
        "/api/v1/suggestions",
        json={"candidate_male_id": male_id, "candidate_female_id": female_id},
        headers=matchmaker_headers,
    )
    assert created.status_code == 201
    suggestion = await suggestion_repo.get_suggestion_by_id(mock_db, created.json()["id"])

    with patch(
        "app.routers.match_run.matcher.run_match",
        new=AsyncMock(return_value=[suggestion]),
    ):
        resp = await http_client.post(
            "/api/v1/match-run",
            json={"candidate_id": male_id},
            headers=matchmaker_headers,
        )

    assert resp.status_code == 200
    item = resp.json()["suggestions"][0]
    assert item["candidate_male_name"] == "Yosef Cohen"
    assert item["candidate_female_name"] == "Rivka Levi"


async def test_suggestion_endpoints_leave_names_empty(
    http_client, matchmaker_headers
):
    """Other endpoints don't look up names; the new fields default to null."""
    male_id = await _create_candidate(http_client, matchmaker_headers, VALID_MALE_PAYLOAD)
    female_id = await _create_candidate(http_client, matchmaker_headers, VALID_FEMALE_PAYLOAD)
    created = await http_client.post(
        "/api/v1/suggestions",
        json={"candidate_male_id": male_id, "candidate_female_id": female_id},
        headers=matchmaker_headers,
    )
    assert created.status_code == 201
    body = created.json()
    assert body.get("candidate_male_name") is None
    assert body.get("candidate_female_name") is None


async def test_match_run_daily_quota(http_client, matchmaker_headers, matchmaker_user, mock_db):
    from datetime import datetime

    male_id = await _create_candidate(http_client, matchmaker_headers, VALID_MALE_PAYLOAD)
    await mock_db["candidates"].update_one(
        {"_id": ObjectId(male_id)},
        {"$set": {"preferences_embedding": [0.1, 0.2, 0.3]}},
    )
    # Pretend the user already used the whole daily quota.
    from app.config import get_settings
    limit = get_settings().match_runs_per_user_per_day
    await mock_db["match_runs"].insert_many(
        [{"matchmaker_id": ObjectId(matchmaker_user["id"]), "at": datetime.utcnow()} for _ in range(limit)]
    )

    with patch("app.routers.match_run.matcher.run_match", new=AsyncMock(return_value=[])):
        resp = await http_client.post(
            "/api/v1/match-run", json={"candidate_id": male_id}, headers=matchmaker_headers
        )
    assert resp.status_code == 429


async def test_match_run_quota_exempts_admin(http_client, admin_headers, admin_user, mock_db):
    from datetime import datetime

    male_id = await _create_candidate(http_client, admin_headers, VALID_MALE_PAYLOAD)
    await mock_db["candidates"].update_one(
        {"_id": ObjectId(male_id)},
        {"$set": {"preferences_embedding": [0.1, 0.2, 0.3]}},
    )
    from app.config import get_settings
    limit = get_settings().match_runs_per_user_per_day
    await mock_db["match_runs"].insert_many(
        [{"matchmaker_id": ObjectId(admin_user["id"]), "at": datetime.utcnow()} for _ in range(limit)]
    )

    with patch("app.routers.match_run.matcher.run_match", new=AsyncMock(return_value=[])):
        resp = await http_client.post(
            "/api/v1/match-run", json={"candidate_id": male_id}, headers=admin_headers
        )
    assert resp.status_code == 200
