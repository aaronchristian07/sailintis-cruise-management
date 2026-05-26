use rwf::prelude::*;
use serde::{Serialize, Deserialize};

/// The model.
#[derive(Clone, macros::Model, Serialize, Deserialize)]
struct User {
    id: Option<i64>,
    email: String,
}

/// The controller.
#[derive(Default, macros::ModelController)]
struct Users;

#[async_trait]
impl ModelController for Users {
    type Model = User;

    /* All methods are implemented automatically. */
}