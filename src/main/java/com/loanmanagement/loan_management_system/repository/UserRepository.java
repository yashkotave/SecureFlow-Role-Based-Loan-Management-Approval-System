package com.loanmanagement.loan_management_system.repository;




import com.loanmanagement.loan_management_system.entity.User;
import com.loanmanagement.loan_management_system.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRole(Role role);
}
