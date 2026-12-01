package com.loanmanagement.loan_management_system;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"spring.datasource.url=jdbc:h2:mem:secureflow;DB_CLOSE_DELAY=-1",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
		"spring.jpa.hibernate.ddl-auto=create-drop",
		"app.seed-admin.email=test-admin@secureflow.local",
		"app.seed-admin.password=test-admin-password"
})
class LoanManagementSystemApplicationTests {

	@Test
	void contextLoads() {
	}

}
