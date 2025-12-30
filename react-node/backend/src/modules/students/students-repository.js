const { processDBRequest } = require("../../utils");

const findAllStudents = async (payload) => {
    const { search, class: className, section, page, limit } = payload;
    
    let queryParams = [];
    let whereConditions = ['t1.role_id = 3'];
    
    if (search) {
        const searchPattern = `%${search}%`;
        whereConditions.push(`(t1.name ILIKE $${queryParams.length + 1} OR t1.email ILIKE $${queryParams.length + 2})`);
        queryParams.push(searchPattern, searchPattern);
    }
    
    if (className) {
        whereConditions.push(`t3.class_name = $${queryParams.length + 1}`);
        queryParams.push(className);
    }
    
    if (section) {
        whereConditions.push(`t3.section_name = $${queryParams.length + 1}`);
        queryParams.push(section);
    }
    
    const whereClause = whereConditions.join(' AND ');
    
    let query = `
        SELECT
            t1.id,
            t1.name,
            t1.email,
            t3.class_name AS "class",
            t3.section_name AS "section"
        FROM users t1
        LEFT JOIN user_profiles t3 ON t1.id = t3.user_id
        WHERE ${whereClause}
        ORDER BY t1.id`;
    
    if (limit) {
        query += ` LIMIT $${queryParams.length + 1}`;
        queryParams.push(limit);
    }
    
    if (page && limit) {
        const offset = (page - 1) * limit;
        query += ` OFFSET $${queryParams.length + 1}`;
        queryParams.push(offset);
    }
    
    const { rows } = await processDBRequest({ query, queryParams });
    return rows;
}

const countAllStudents = async (payload) => {
    const { search, class: className, section } = payload;
    
    let whereConditions = ['t1.role_id = 3'];
    let queryParams = [];
    
    if (search) {
        const searchPattern = `%${search}%`;
        whereConditions.push(`(t1.name ILIKE $${queryParams.length + 1} OR t1.email ILIKE $${queryParams.length + 2})`);
        queryParams.push(searchPattern, searchPattern);
    }
    
    if (className) {
        whereConditions.push(`t3.class_name = $${queryParams.length + 1}`);
        queryParams.push(className);
    }
    
    if (section) {
        whereConditions.push(`t3.section_name = $${queryParams.length + 1}`);
        queryParams.push(section);
    }
    
    const whereClause = whereConditions.join(' AND ');
    
    const query = `
        SELECT COUNT(*) as total
        FROM users t1
        LEFT JOIN user_profiles t3 ON t1.id = t3.user_id
        WHERE ${whereClause}
    `;
    
    const { rows } = await processDBRequest({ query, queryParams });
    return parseInt(rows[0].total, 10);
}

const addStudentRecord = async (payload) => {
    const { db } = require("../../config");
    const client = await db.connect();

    try {
        await client.query("BEGIN");
        const { 
            name, 
            email, 
            password,
            class_name, 
            section_name, 
            roll, 
            dob, 
            father_name, 
            father_phone,
        } = payload;
        
        const studentRoleId = 3;
        
        // password hash logic will be added here
        
        const insertUserQuery = `
            INSERT INTO users (name, email, role_id, password) 
            VALUES ($1, $2, $3, $4) 
            RETURNING id
        `;
        const userParams = [name, email, studentRoleId, password];
        const userResult = await client.query(insertUserQuery, userParams);
        const userId = userResult.rows[0].id;

        const insertProfileQuery = `
            INSERT INTO user_profiles (
                user_id,
                class_name,
                section_name,
                roll,
                dob,
                father_name,
                father_phone) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `;
        const profileParams = [
            userId,
            class_name || null,
            section_name || null,
            roll || null,
            dob || null,
            father_name || null,
            father_phone || null];

        await client.query(insertProfileQuery, profileParams);
        await client.query("COMMIT");
        
        return {
            status: true,
            message: "Student added successfully",
            userId: userId
        };
    } catch (error) {
        await client.query("ROLLBACK");
        return {
            status: false,
            message: error.message || "Unable to add student"
        };
    } finally {
        client.release();
    }
}

const updateStudentRecord = async (payload) => {
  try {
    const { name, email, userId } = payload;
    const studentName = name || payload.basicDetails?.name;
    const studentEmail = email || payload.basicDetails?.email;

    if (!studentName || !studentEmail) {
      return {
        status: false,
        message: "Name and email are required"
      };
    }

    const currentDate = new Date();
    const query = `
      UPDATE users
      SET name = $1, email = $2, updated_dt = $3
      WHERE id = $4 AND role_id = 3
      RETURNING id
    `;
    const queryParams = [studentName, studentEmail, currentDate, userId];
    
    const { rows, rowCount } = await processDBRequest({ query, queryParams });
    
    if (rowCount === 0) {
      return {
        status: false,
        message: "Student not found or update failed"
      };
    }
    
    return {
      status: true,
      message: "Student updated successfully"
    };
  } catch (error) {
    return {
      status: false,
      message: error.message || "Unable to update student"
    };
  }
};

const findStudentDetail = async (id) => {
    const query = `
        SELECT
            u.id,
            u.name,
            u.email,
            p.dob,
            p.class_name AS "class",
            p.section_name AS "section",
            p.roll,
            p.father_name AS "fatherName",
            p.father_phone AS "fatherPhone",
            p.admission_dt AS "admissionDate"
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        WHERE u.id = $1`;
    const queryParams = [id];
    const { rows } = await processDBRequest({ query, queryParams });
    return rows[0];
}

const deleteStudentById = async (userId) => {
    const { db } = require("../../config");
    const client = await db.connect();
    
    try {
        await client.query("BEGIN");
        const deleteProfileQuery = `DELETE FROM user_profiles WHERE user_id = $1`;
        await client.query(deleteProfileQuery, [userId]);
        
        const deleteUserQuery = `DELETE FROM users WHERE id = $1 AND role_id = 3`;
        const result = await client.query(deleteUserQuery, [userId]);
        
        await client.query("COMMIT");
        return result.rowCount;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
  findAllStudents,
  countAllStudents,
  addStudentRecord,
  updateStudentRecord,
  findStudentDetail,
  deleteStudentById,
};
