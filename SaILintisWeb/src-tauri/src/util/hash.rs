use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use rand::Rng;

// docs: https://docs.rs/argon2/latest/argon2/
pub fn hash_password(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);

    let argon2 = Argon2::default();

    let password_hash = argon2
        .hash_password(password.as_bytes(), &salt)
        .map_err(|e| format!("Hash failed: {}", e))?
        .to_string();

    Ok(password_hash)
}

pub fn verify_password(password_input: &str, stored_phc_hash: &str) -> Result<bool, String> {
    let parsed_hash = PasswordHash::new(stored_phc_hash)
        .map_err(|e| format!("parse hash to verify password fail: {}", e))?;

    let argon2 = Argon2::default();

    let is_valid = argon2
        .verify_password(password_input.as_bytes(), &parsed_hash)
        .is_ok();

    Ok(is_valid)
}

pub fn generate_random_password() -> String {
    let charset: Vec<char> =
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*"
            .chars()
            .collect();
    let mut rng = rand::thread_rng();
    (0..12)
        .map(|_| charset[rng.gen_range(0..charset.len())])
        .collect()
}
