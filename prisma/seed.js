const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function hash(pw) {
  return bcrypt.hash(pw, 10);
}

async function main() {
  // Clear all data
  await prisma.tbl_schedule.deleteMany();
  await prisma.tbl_registration.deleteMany();
  await prisma.tbl_development.deleteMany();
  await prisma.tbl_package_plans.deleteMany();
  await prisma.tbl_settings.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rSP.deleteMany();
  await prisma.infraProvider.deleteMany();

  // ── Infra Providers ──
  const infraA = await prisma.infraProvider.create({
    data: {
      name: 'Maxis Infrastructure',
      slug: 'maxis',
      primaryColor: '#00A19C',
      secondaryColor: '#00897B',
    },
  });

  const infraB = await prisma.infraProvider.create({
    data: {
      name: 'Celcom Infra',
      slug: 'celcom',
      primaryColor: '#1A237E',
      secondaryColor: '#283593',
    },
  });

  const infraC = await prisma.infraProvider.create({
    data: {
      name: 'Time Fibre',
      slug: 'time',
      primaryColor: '#E65100',
      secondaryColor: '#EF6C00',
    },
  });

  // ── RSPs ──
  // Under Infra A
  const rspA1 = await prisma.rSP.create({
    data: { name: 'Maxis Home', slug: 'maxis-home', providerId: infraA.id, isWhiteLabel: false },
  });
  const rspA2 = await prisma.rSP.create({
    data: { name: 'Streamyx Pro', slug: 'streamyx-pro', providerId: infraA.id, isWhiteLabel: true, primaryColor: '#6A1B9A', secondaryColor: '#8E24AA' },
  });

  // Under Infra B
  const rspB1 = await prisma.rSP.create({
    data: { name: 'Celcom Broadband', slug: 'celcom-bb', providerId: infraB.id, isWhiteLabel: false },
  });
  const rspB2 = await prisma.rSP.create({
    data: { name: 'Xpedia Fiber', slug: 'xpedia-fiber', providerId: infraB.id, isWhiteLabel: true, primaryColor: '#C62828', secondaryColor: '#D32F2F' },
  });

  // Under Infra C
  const rspC1 = await prisma.rSP.create({
    data: { name: 'Time dotCom', slug: 'time-dotcom', providerId: infraC.id, isWhiteLabel: false },
  });

  // ── Users ──
  const pw = await hash('admin123');

  const naisUser = await prisma.user.create({
    data: { email: 'admin@nais.com', password: pw, name: 'NAIS Superadmin', role: 'nais' },
  });

  const infraAAdmin = await prisma.user.create({
    data: { email: 'admin@maxis.com', password: pw, name: 'Maxis Admin', role: 'infra_admin', providerId: infraA.id },
  });
  const infraBAdmin = await prisma.user.create({
    data: { email: 'admin@celcom.com', password: pw, name: 'Celcom Admin', role: 'infra_admin', providerId: infraB.id },
  });
  const infraCAdmin = await prisma.user.create({
    data: { email: 'admin@time.com', password: pw, name: 'Time Admin', role: 'infra_admin', providerId: infraC.id },
  });

  const rspA1Admin = await prisma.user.create({
    data: { email: 'admin@maxis-home.com', password: pw, name: 'Maxis Home Admin', role: 'rsp_admin', providerId: infraA.id, rspId: rspA1.id },
  });
  const rspA2Admin = await prisma.user.create({
    data: { email: 'admin@streamyx-pro.com', password: pw, name: 'Streamyx Pro Admin', role: 'rsp_admin', providerId: infraA.id, rspId: rspA2.id },
  });
  const rspB1Admin = await prisma.user.create({
    data: { email: 'admin@celcom-bb.com', password: pw, name: 'Celcom BB Admin', role: 'rsp_admin', providerId: infraB.id, rspId: rspB1.id },
  });

  const installer1 = await prisma.user.create({
    data: { email: 'tech1@maxis.com', password: pw, name: 'Ahmad Tech', role: 'installer', providerId: infraA.id },
  });
  const installer2 = await prisma.user.create({
    data: { email: 'tech2@celcom.com', password: pw, name: 'Siti Tech', role: 'installer', providerId: infraB.id },
  });
  const installer3 = await prisma.user.create({
    data: { email: 'tech1@time.com', password: pw, name: 'Raju Tech', role: 'installer', providerId: infraC.id },
  });

  // ── Plans (tenant-scoped) ──
  const plansInfraA = await Promise.all([
    prisma.tbl_package_plans.create({ data: { PlanName: 'MaxFiber 100Mbps', PriceMonthly: 99.00, ContractDuration: 12, SpeedUpDown: '100/100 Mbps', providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'MaxFiber 300Mbps', PriceMonthly: 149.00, ContractDuration: 12, SpeedUpDown: '300/300 Mbps', providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'MaxFiber 500Mbps', PriceMonthly: 199.00, ContractDuration: 24, SpeedUpDown: '500/200 Mbps', providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Streamyx Lite', PriceMonthly: 79.00, ContractDuration: 12, SpeedUpDown: '50/50 Mbps', providerId: infraA.id, rspId: rspA2.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Streamyx Pro', PriceMonthly: 129.00, ContractDuration: 24, SpeedUpDown: '200/200 Mbps', providerId: infraA.id, rspId: rspA2.id } }),
  ]);

  const plansInfraB = await Promise.all([
    prisma.tbl_package_plans.create({ data: { PlanName: 'Celcom 100Mbps', PriceMonthly: 89.00, ContractDuration: 12, SpeedUpDown: '100/50 Mbps', providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Celcom 500Mbps', PriceMonthly: 179.00, ContractDuration: 24, SpeedUpDown: '500/200 Mbps', providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Xpedia Basic', PriceMonthly: 69.00, ContractDuration: 12, SpeedUpDown: '30/30 Mbps', providerId: infraB.id, rspId: rspB2.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Xpedia Ultra', PriceMonthly: 249.00, ContractDuration: 24, SpeedUpDown: '800/800 Mbps', providerId: infraB.id, rspId: rspB2.id } }),
  ]);

  const plansInfraC = await Promise.all([
    prisma.tbl_package_plans.create({ data: { PlanName: 'Time 300Mbps', PriceMonthly: 139.00, ContractDuration: 12, SpeedUpDown: '300/300 Mbps', providerId: infraC.id, rspId: rspC1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Time 1Gbps', PriceMonthly: 249.00, ContractDuration: 24, SpeedUpDown: '1000/1000 Mbps', providerId: infraC.id, rspId: rspC1.id } }),
    prisma.tbl_package_plans.create({ data: { PlanName: 'Time 2Gbps', PriceMonthly: 399.00, ContractDuration: 24, SpeedUpDown: '2000/2000 Mbps', providerId: infraC.id, rspId: rspC1.id } }),
  ]);

  // ── Buildings (tenant-scoped) ──
  const buildingsA = await Promise.all([
    prisma.tbl_development.create({ data: { BuildingName: 'Tower A', BlocksJSON: JSON.stringify([{ name: 'A', levels: 20 }, { name: 'B', levels: 20 }]), Address: 'Jalan Ampang, KL', providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_development.create({ data: { BuildingName: 'Tower B', BlocksJSON: JSON.stringify([{ name: 'A', levels: 25 }, { name: 'B', levels: 25 }]), Address: 'Jalan Tun Razak, KL', providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_development.create({ data: { BuildingName: 'Villa Residency', BlocksJSON: JSON.stringify([{ name: 'A', levels: 10 }, { name: 'B', levels: 10 }]), Address: 'Bangi, Selangor', providerId: infraA.id, rspId: rspA2.id } }),
  ]);

  const buildingsB = await Promise.all([
    prisma.tbl_development.create({ data: { BuildingName: 'Block C', BlocksJSON: JSON.stringify([{ name: '', levels: 15 }]), Address: 'Damansara Heights, KL', providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_development.create({ data: { BuildingName: 'Phase 1', BlocksJSON: JSON.stringify([{ name: 'A', levels: 30 }, { name: 'B', levels: 30 }]), Address: 'Cyberjaya, Selangor', providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_development.create({ data: { BuildingName: 'Green Residence', BlocksJSON: JSON.stringify([{ name: 'A', levels: 15 }]), Address: 'Shah Alam, Selangor', providerId: infraB.id, rspId: rspB2.id } }),
  ]);

  const buildingsC = await Promise.all([
    prisma.tbl_development.create({ data: { BuildingName: 'Pinnacle Tower', BlocksJSON: JSON.stringify([{ name: 'A', levels: 40 }, { name: 'B', levels: 40 }]), Address: 'KLCC, KL', providerId: infraC.id, rspId: rspC1.id } }),
    prisma.tbl_development.create({ data: { BuildingName: 'Solaris Dutamas', BlocksJSON: JSON.stringify([{ name: 'A', levels: 20 }, { name: 'B', levels: 20 }, { name: 'C', levels: 20 }]), Address: 'Mont Kiara, KL', providerId: infraC.id, rspId: rspC1.id } }),
  ]);

  // ── Subscribers (tenant-scoped) ──
  const subsA = await Promise.all([
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Ahmad Bin Ismail', IC_PassportNumber: '881012-10-1234', ContactNumber: '+6012-345 6789', EmailAddress: 'ahmad@email.com', UnitNumber: 'A-12-05', FloorNumber: '12', BlockNumber: 'A', BuildingID: buildingsA[0].BuildingID, PlanID: plansInfraA[1].PlanID, providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_registration.create({ data: { CustomerType: 'White Label', ClientName: 'Siti Nurhaliza', IC_PassportNumber: '900101-14-5678', ContactNumber: '+6013-456 7890', EmailAddress: 'siti@email.com', UnitNumber: 'B-08-15', FloorNumber: '8', BlockNumber: 'B', BuildingID: buildingsA[0].BuildingID, PlanID: plansInfraA[2].PlanID, providerId: infraA.id, rspId: rspA1.id } }),
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Rajesh Kumar', IC_PassportNumber: '850615-10-9012', ContactNumber: '+6014-567 8901', EmailAddress: 'rajesh@email.com', UnitNumber: 'A-03-10', FloorNumber: '3', BlockNumber: 'A', BuildingID: buildingsA[2].BuildingID, PlanID: plansInfraA[3].PlanID, providerId: infraA.id, rspId: rspA2.id } }),
  ]);

  const subsB = await Promise.all([
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Mei Ling Tan', IC_PassportNumber: '870303-13-3456', ContactNumber: '+6016-789 0123', EmailAddress: 'mei@email.com', UnitNumber: 'C-05-01', FloorNumber: '5', BlockNumber: '1', BuildingID: buildingsB[0].BuildingID, PlanID: plansInfraB[0].PlanID, providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_registration.create({ data: { CustomerType: 'White Label', ClientName: 'Kumar A/L Raju', IC_PassportNumber: '920812-10-7890', ContactNumber: '+6017-890 1234', EmailAddress: 'kumar@email.com', UnitNumber: 'P1-A-15-03', FloorNumber: '15', BlockNumber: 'A', BuildingID: buildingsB[1].BuildingID, PlanID: plansInfraB[1].PlanID, providerId: infraB.id, rspId: rspB1.id } }),
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Sarah Jones', IC_PassportNumber: '951212-10-2345', ContactNumber: '+6018-901 2345', EmailAddress: 'sarah@email.com', UnitNumber: 'A-08-12', FloorNumber: '8', BlockNumber: 'A', BuildingID: buildingsB[2].BuildingID, PlanID: plansInfraB[2].PlanID, providerId: infraB.id, rspId: rspB2.id } }),
  ]);

  const subsC = await Promise.all([
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Dato\' Kamal', IC_PassportNumber: '700101-10-5678', ContactNumber: '+6019-012 3456', EmailAddress: 'kamal@email.com', UnitNumber: 'A-25-01', FloorNumber: '25', BlockNumber: 'A', BuildingID: buildingsC[0].BuildingID, PlanID: plansInfraC[1].PlanID, providerId: infraC.id, rspId: rspC1.id } }),
    prisma.tbl_registration.create({ data: { CustomerType: 'Open Access', ClientName: 'Lim Wei Liang', IC_PassportNumber: '880505-10-6789', ContactNumber: '+6011-234 5678', EmailAddress: 'weiliang@email.com', UnitNumber: 'B-10-05', FloorNumber: '10', BlockNumber: 'B', BuildingID: buildingsC[1].BuildingID, PlanID: plansInfraC[0].PlanID, providerId: infraC.id, rspId: rspC1.id } }),
  ]);

  // ── Schedules ──
  // Infra A schedules
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsA[0].ID, InstallationStatus: 'Pending Installation', assignedTo: installer1.id } });
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsA[1].ID, ScheduledDate: new Date('2026-07-11T14:00:00'), PPPOE_Username: 'SITI900101', PPPOE_Password: 'pass5678', VLAN_ID: 102, InstallationStatus: 'Assigned to Tech', assignedTo: installer1.id } });
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsA[2].ID, InstallationStatus: 'Pending Installation' } });

  // Infra B schedules
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsB[0].ID, ScheduledDate: new Date('2026-07-12T10:00:00'), PPPOE_Username: 'MEILING870303', PPPOE_Password: 'pass3456', VLAN_ID: 201, InstallationStatus: 'Assigned to Tech', assignedTo: installer2.id } });
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsB[1].ID, InstallationStatus: 'Pending Installation' } });
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsB[2].ID, InstallationStatus: 'Pending Installation' } });

  // Infra C schedules
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsC[0].ID, ScheduledDate: new Date('2026-07-10T09:00:00'), PPPOE_Username: 'KAMAL700101', PPPOE_Password: 'pass5678', VLAN_ID: 301, InstallationStatus: 'Assigned to Tech', assignedTo: installer3.id } });
  await prisma.tbl_schedule.create({ data: { RegistrationID: subsC[1].ID, InstallationStatus: 'Pending Installation' } });

  console.log('✅ Multi-tenant database seeded successfully!');
  console.log('');
  console.log('  ── Login Credentials (password: admin123) ──');
  console.log('  Superadmin:     admin@nais.com');
  console.log('  Infra A Admin:  admin@maxis.com');
  console.log('  Infra B Admin:  admin@celcom.com');
  console.log('  Infra C Admin:  admin@time.com');
  console.log('  RSP A1 Admin:   admin@maxis-home.com');
  console.log('  RSP A2 Admin:   admin@streamyx-pro.com');
  console.log('  RSP B1 Admin:   admin@celcom-bb.com');
  console.log('  Installer A:    tech1@maxis.com');
  console.log('  Installer B:    tech2@celcom.com');
  console.log('  Installer C:    tech1@time.com');
  console.log('');
  console.log(`  Infra Providers: ${infraA.name}, ${infraB.name}, ${infraC.name}`);
  console.log(`  RSPs: ${rspA1.name}, ${rspA2.name}, ${rspB1.name}, ${rspB2.name}, ${rspC1.name}`);
  console.log(`  Plans: ${[...plansInfraA, ...plansInfraB, ...plansInfraC].length}`);
  console.log(`  Buildings: ${[...buildingsA, ...buildingsB, ...buildingsC].length}`);
  console.log(`  Subscribers: ${[...subsA, ...subsB, ...subsC].length}`);
  console.log(`  Users: ${await prisma.user.count()}`);
}

main()
  .catch((e) => { console.error('Seed error:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
