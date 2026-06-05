async function run() {
  try {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: 'admin@hms.local', password: 'Password123!'})
    });
    const loginData = await loginRes.json();
    const token = loginData.data?.token || loginData.token;
    
    if (!token) {
      console.log('Login failed', loginData);
      return;
    }
    
    const invRes = await fetch('http://localhost:5000/api/invitations', {
      headers: {'Authorization': 'Bearer ' + token}
    });
    const invData = await invRes.json();
    const invitations = invData.data;
    
    let targetInvId;
    if (!invitations || invitations.length === 0) {
      console.log('No invitations found. Creating one...');
      const createRes = await fetch('http://localhost:5000/api/invitations', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: 'test.staff@hms.local', role: 'DOCTOR', firstName: 'Test', lastName: 'Staff' })
      });
      const createData = await createRes.json();
      console.log('Created:', createData);
      targetInvId = createData.data.id;
    } else {
      const inv = invitations.find(i => !i.used);
      if (inv) {
         targetInvId = inv.id;
      } else {
         console.log('No pending invitations found to resend.');
         return;
      }
    }
    
    console.log('Resending invitation:', targetInvId);
    const resendRes = await fetch('http://localhost:5000/api/invitations/' + targetInvId + '/resend', {
      method: 'POST',
      headers: {'Authorization': 'Bearer ' + token}
    });
    console.log('Resend Result:', await resendRes.json());
  } catch (err) {
    console.error(err);
  }
}
run();
