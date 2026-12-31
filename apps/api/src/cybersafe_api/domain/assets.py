from enum import StrEnum


class Category(StrEnum):
    COMPUTER = "computer"
    SMARTPHONE = "smartphone"
    TABLET = "tablet"
    NETWORK = "network"
    ONLINE_ACCOUNT = "online_account"
    IOT_DEVICE = "iot_device"
    WEBSITE = "website"
    SERVER = "server"
    STORAGE = "storage"
    OTHER = "other"


class Importance(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"
