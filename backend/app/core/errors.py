from dataclasses import dataclass


@dataclass(frozen=True)
class ApiError(Exception):
    status_code: int
    code: str
    message: str
    details: list[dict[str, str]] | None = None

    def __str__(self) -> str:
        return self.message


def unauthorized(message: str = "Authentication is required.") -> ApiError:
    return ApiError(401, "UNAUTHORIZED", message)


def forbidden(message: str = "You do not have access to this workspace.") -> ApiError:
    return ApiError(403, "FORBIDDEN", message)


def not_found(message: str = "The requested resource was not found.") -> ApiError:
    return ApiError(404, "NOT_FOUND", message)


def bad_request(message: str, code: str = "BAD_REQUEST") -> ApiError:
    return ApiError(400, code, message)
