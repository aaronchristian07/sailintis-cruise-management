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
(1, 0),
(1, 1),
(2, 0),
(2, 1),
(3, 0),
(3, 1),
(4, 0),
(4, 1),
(5, 0),
(5, 1),
(5, 2),
(5, 3),
(6, 0),
(6, 1),
(7, 0),
(7, 1),
(8, 0),
(8, 1),
(9, 0),
(9, 1),
(10, 0),
(10, 1),
(11, 0),
(11, 1),
(12, 0),
(12, 1),
(13, 0),
(13, 1),
(14, 0),
(14, 1),
(15, 0),
(15, 1),
(16, 0),
(16, 1),
(17, 0),
(17, 1),
(18, 0),
(18, 1),
(19, 0),
(19, 1),
(20, 0),
(20, 1),
(21, 0),
(21, 1),
(22, 0),
(22, 1);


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


### optional (for after truncate): reset auto_increment start value 
SELECT setval(
    pg_get_serial_sequence('table_name', 'column_name'), 
    coalesce((SELECT max('column_name') FROM table_name), 0) + 1, 
    false
);