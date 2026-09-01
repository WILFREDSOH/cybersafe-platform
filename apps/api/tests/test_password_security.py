from cybersafe_api.security.password import hash_password, verify_password


def test_hash_password_does_not_return_plaintext() -> None:
    password = "CyberSafe-Test-123!"

    hashed_password = hash_password(password)

    assert hashed_password != password


def test_hash_password_can_be_verified() -> None:
    password = "CyberSafe-Test-123!"

    hashed_password = hash_password(password)

    assert verify_password(password, hashed_password)


def test_wrong_password_is_rejected() -> None:
    password = "CyberSafe-Test-123!"
    wrong_password = "WrongPassword!"

    hashed_password = hash_password(password)

    assert not verify_password(wrong_password, hashed_password)


def test_same_password_generates_different_hashes() -> None:
    password = "CyberSafe-Test-123!"

    first_hash = hash_password(password)
    second_hash = hash_password(password)

    assert first_hash != second_hash
    assert verify_password(password, first_hash)
    assert verify_password(password, second_hash)
