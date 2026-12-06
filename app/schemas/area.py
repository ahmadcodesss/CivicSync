from pydantic import BaseModel


class AreaResponse(BaseModel):
    id: int
    name: str
    city: str

    class Config:
        from_attributes = True