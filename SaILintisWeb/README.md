# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

# SaILintis
## Database Setup

`sea-orm-cli migrate refresh`

### in psql:
BEGIN;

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

insert into permissions (name)
values
('home'),
('profile'),
('create_crew_account'),
('get_all_users'),
('update_crew_account'),
('get_tasks_for_engineer');

insert into parts (name, inventory_count, condition) values
('Piston Rings', 10, 'New'),
('Piston Rings', 3, 'Used'),
('Piston Rings', 5, 'Damaged'),
('Bearings', 100, 'New'),
('Bearings', 50, 'Used'),
('Bearings', 20, 'Damaged'),
('Mechanical Seals', 67, 'New'),
('Mechanical Seals', 21, 'Used'),
('Mechanical Seals', 9, 'Damaged');

INSERT INTO route_waypoint (
    waypoint_id, voyage_id, port_name, sequence_order, scheduled_arrival, scheduled_departure, notes
) VALUES 
(1, 1, 'Port of Rotterdam', 1, '2026-06-12 10:00:00+00', '2026-06-12 10:00:00+00', 'Initial departure point with heavy cargo loading.'),
(2, 1, 'Port of New York', 2, '2026-06-22 10:00:00+00', '2026-06-12 10:00:00+00', NULL);
(3, 1, 'Port of New York', 2, '2026-06-24 12:00:00+00', '2026-06-12 15:00:00+00', NULL);

### optional (for after truncate): reset auto_increment start value 
SELECT setval(
    pg_get_serial_sequence('permissions', 'id'),
    COALESCE((SELECT MAX(id) FROM permissions), 0) + 1,
    false
);