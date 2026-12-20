pub use sea_orm_migration::prelude::*;

mod housekeeping;
mod m20220101_000001_create_table;
mod m20220101_000002_create_table;
mod m20220101_000003_create_table;
mod m20220101_000011_create_safety_management;
mod m20240001_000004_medical;
mod m20240001_000005_create_finance_tables;
mod m20240001_000006_create_operational_employee;
mod m20240001_000007_create_cruise_ops_tables;
mod m20240001_000008_create_hr;
mod m20240001_000009_create_ship_captain;
mod m20240001_000010_create_retaurant;
mod m20240001_000012_create_transactions;
mod m20240001_000013_create_it_admin;
mod m20240001_000010_create_security_tables;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20220101_000001_create_table::Migration),
            Box::new(m20220101_000002_create_table::Migration),
            Box::new(m20220101_000003_create_table::Migration),
            Box::new(housekeeping::Migration),
            Box::new(m20240001_000004_medical::Migration),
            Box::new(m20240001_000005_create_finance_tables::Migration),
            Box::new(m20240001_000006_create_operational_employee::Migration),
            Box::new(m20240001_000007_create_cruise_ops_tables::Migration),
            Box::new(m20240001_000008_create_hr::Migration),
            Box::new(m20240001_000009_create_ship_captain::Migration),
            Box::new(m20240001_000010_create_retaurant::Migration),
            Box::new(m20220101_000011_create_safety_management::Migration),
            Box::new(m20240001_000012_create_transactions::Migration),
            Box::new(m20240001_000013_create_it_admin::Migration),
            Box::new(m20240001_000010_create_security_tables::Migration),
        ]
    }
}
