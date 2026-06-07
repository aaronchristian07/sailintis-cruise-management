#[derive(Debug, PartialEq)]
pub enum AppPage {
    LoginPage,
    RegisterPage,
    HomePage,
    CreateCrewAccount,
    ProfilePage,
    ViewAccounts
}

impl AppPage {
    pub fn is_allowed(&self, user_type: &str, role_name: &str) -> bool {
        let role_lower = role_name.to_lowercase();
        let type_lower = user_type.to_lowercase();
        println!("role: {}, type: {}", role_lower, type_lower);
        match self {
            AppPage::LoginPage => {
                // println!("login true");
                true
            }
            AppPage::RegisterPage => {
                // println!("register true");
                true
            }
            AppPage::HomePage => {
                // println!("home true");
                true
            }
            AppPage::CreateCrewAccount => {
                // println!("createcrew {}", type_lower == "crew_member" && role_lower == "it system administrator");
                type_lower == "crew_member" && role_lower == "it system administrator"
            }
            AppPage::ViewAccounts => {
                // println!("view accounts {}", type_lower == "crew_member" && role_lower == "it system administrator");
                type_lower == "crew_member" && role_lower == "it system administrator"
            }
            AppPage::ProfilePage => {
                // println!("profile true");
                true
            }
        }
    }
}