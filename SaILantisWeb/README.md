# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

# SaILantis
## Database Setup

`sea-orm-cli migrate refresh`

### in psql:
INSERT INTO roles (name) VALUES 
('Passenger'),
('HR Manager'),
('Finance Manager'),
('Cruise Line Executive Director'),
('IT System Administrator'),
('Cruise Operations Director'),
('Ship Captain'),
('Operations Manager'),
('Engineer'),
('Chief Engineer'),
('Safety Officer'),
('Front Desk Officer'),
('Housekeeping Staff'),
('Housekeeping Supervisor'),
('Restaurant Manager'),
('Entertainment Staff'),
('Entertainment Manager'),
('Medical Officer'),
('Onboard Security Officer'),
('Travel Agent'),
('Supplier'),
('Port Authority Officer');

insert into permissions
(id, name)
values
(0, 'home'),
(1, 'profile'),
(2, 'create-crew-account'),
(3, 'view-accounts');

INSERT INTO roles_permissions
(role_id, permission_id)
VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 2),
(3, 1),
(3, 2),
(4, 1),
(4, 2),
(5, 1),
(5, 2),
(5, 3),
(5, 4),
(5, 5),
(6, 1),
(6, 2),
(7, 1),
(7, 2),
(8, 1),
(8, 2),
(9, 1),
(9, 2),
(10, 1),
(10, 2),
(11, 1),
(11, 2),
(12, 1),
(12, 2),
(13, 1),
(13, 2),
(14, 1),
(14, 2),
(15, 1),
(15, 2),
(16, 1),
(16, 2),
(17, 1),
(17, 2),
(18, 1),
(18, 2),
(19, 1),
(19, 2),
(20, 1),
(20, 2),
(21, 1),
(21, 2),
(22, 1),
(22, 2);

INSERT INTO roles (name) VALUES 
('Passenger'),
('HR Manager'),
('Finance Manager'),
('Cruise Line Executive Director'),
('IT System Administrator'),
('Cruise Operations Director'),
('Ship Captain'),
('Operations Manager'),
('Engineer'),
('Chief Engineer'),
('Safety Officer'),
('Front Desk Officer'),
('Housekeeping Staff'),
('Housekeeping Supervisor'),
('Restaurant Manager'),
('Entertainment Staff'),
('Entertainment Manager'),
('Medical Officer'),
('Onboard Security Officer'),
('Travel Agent'),
('Supplier'),
('Port Authority Officer');

insert into permissions (name)
values
('home'),
('profile'),
('create_crew_account'),
('get_all_users'),
('update_crew_account');

### optional (for after truncate): reset auto_increment start value 
SELECT setval(
    pg_get_serial_sequence('table_name', 'column_name'),
    COALESCE((SELECT MAX(column_name) FROM table_name), 0) + 1,
    false
);