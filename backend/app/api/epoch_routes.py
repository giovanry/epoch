from fastapi import APIRouter, HTTPException

from backend.app.services.epoch_kernel_service import (
    ExecuteCellRequest,
    GradeCodeRequest,
    ResetSessionRequest,
    SimulateLossRequest,
    get_kernel_health,
    grade_python_code,
    inspect_dataset_file,
    kernel_runner,
    simulate_training_loss,
)

epoch_router = APIRouter(prefix="/api")


@epoch_router.get("/health")
def api_health():
    return get_kernel_health()


@epoch_router.post("/execute")
def api_execute(req: ExecuteCellRequest):
    return kernel_runner.execute(
        session_id=req.session_id,
        code=req.code,
        dataset_id=req.dataset_id,
        timeout_sec=req.timeout_sec,
    )


@epoch_router.post("/grade-code")
def api_grade_code(req: GradeCodeRequest):
    return grade_python_code(
        problem_id=req.problem_id,
        user_code=req.user_code,
        test_cases=req.test_cases,
    )


@epoch_router.get("/dataset/{dataset_id}/inspect")
def api_dataset_inspect(dataset_id: str):
    data = inspect_dataset_file(dataset_id)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Dataset '{dataset_id}' not found.")
    return data


@epoch_router.post("/simulate-loss")
def api_simulate_loss(req: SimulateLossRequest):
    return simulate_training_loss(
        learning_rate=req.learning_rate,
        batch_size=req.batch_size,
        epochs=req.epochs,
    )


@epoch_router.post("/reset-session")
def api_reset_session(req: ResetSessionRequest):
    kernel_runner.reset_session(req.session_id)
    return {"status": "reset", "session_id": req.session_id}
