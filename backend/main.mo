import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";


actor {
  include MixinStorage();

  // Access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile
  type UserProfile = {
    name : Text;
    unitNumber : ?Text;
    contactInfo : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Member Management
  type Member = {
    name : Text;
    unitNumber : Text;
    contactInfo : Text;
    isActive : Bool;
  };

  let members = Map.empty<Text, Member>();

  // Complaint Handling
  type ComplaintStatus = {
    #open;
    #inProgress;
    #resolved;
  };

  module ComplaintStatus {
    public func compare(s1 : ComplaintStatus, s2 : ComplaintStatus) : Order.Order {
      switch (s1, s2) {
        case (#open, #inProgress) { #less };
        case (#open, #resolved) { #less };
        case (#inProgress, #open) { #greater };
        case (#inProgress, #resolved) { #less };
        case (#resolved, #open) { #greater };
        case (#resolved, #inProgress) { #greater };
        case (_) { #equal };
      };
    };
  };

  type Complaint = {
    id : Text;
    title : Text;
    description : Text;
    unitNumber : Text;
    status : ComplaintStatus;
    timestamp : Time.Time;
  };

  let complaints = Map.empty<Text, Complaint>();

  // Notice Management
  type Notice = {
    id : Text;
    title : Text;
    body : Text;
    postedDate : Time.Time;
  };

  let notices = Map.empty<Text, Notice>();

  // Payment Tracking
  type PaymentStatus = {
    #paid;
    #pending;
  };

  type PaymentRecord = {
    id : Text;
    unitNumber : Text;
    amount : Nat;
    paymentDate : Time.Time;
    status : PaymentStatus;
  };

  let payments = Map.empty<Text, PaymentRecord>();

  // Maintenance Tracking
  type PaymentMethod = {
    #cash;
    #upi;
    #other;
  };

  type MaintenanceStatus = {
    #paid;
    #pending;
  };

  type MaintenanceRecord = {
    id : Text;
    unitNumber : Text;
    memberName : Text;
    month : Nat; // 1-12
    year : Nat;
    amountDue : Nat;
    amountPaid : Nat;
    paymentDate : ?Time.Time;
    paymentMethod : PaymentMethod;
    upiReference : ?Text;
    status : MaintenanceStatus;
  };

  let maintenanceRecords = Map.empty<Text, MaintenanceRecord>();

  //------------------------------------
  // User Profile Methods
  //------------------------------------

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //------------------------------------
  // Member Methods
  //------------------------------------

  public shared ({ caller }) func addMember(id : Text, name : Text, unitNumber : Text, contactInfo : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add members");
    };
    if (members.containsKey(id)) { Runtime.trap("Duplicate member ID") };
    let newMember = {
      name;
      unitNumber;
      contactInfo;
      isActive = true;
    };
    members.add(id, newMember);
  };

  public shared ({ caller }) func updateMember(id : Text, name : Text, unitNumber : Text, contactInfo : Text, isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update members");
    };
    switch (members.get(id)) {
      case (null) { Runtime.trap("Member does not exist") };
      case (?_) {
        let updatedMember = {
          name;
          unitNumber;
          contactInfo;
          isActive;
        };
        members.add(id, updatedMember);
      };
    };
  };

  public shared ({ caller }) func removeMember(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove members");
    };
    if (not members.containsKey(id)) { Runtime.trap("Member does not exist") };
    members.remove(id);
  };

  public query ({ caller }) func getMember(id : Text) : async Member {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view members");
    };
    switch (members.get(id)) {
      case (null) { Runtime.trap("Member does not exist") };
      case (?member) { member };
    };
  };

  public query ({ caller }) func getAllMembers() : async [Member] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view members");
    };
    members.values().toArray();
  };

  //------------------------------------
  // Complaint Methods
  //------------------------------------
  public shared ({ caller }) func addComplaint(id : Text, title : Text, description : Text, unitNumber : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add complaints");
    };
    if (complaints.containsKey(id)) { Runtime.trap("Duplicate complaint ID") };
    let newComplaint = {
      id;
      title;
      description;
      unitNumber;
      status = #open;
      timestamp = Time.now();
    };
    complaints.add(id, newComplaint);
  };

  public shared ({ caller }) func updateComplaintStatus(id : Text, status : ComplaintStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update complaint status");
    };
    switch (complaints.get(id)) {
      case (null) { Runtime.trap("Complaint does not exist") };
      case (?complaint) {
        let updatedComplaint = {
          id = complaint.id;
          title = complaint.title;
          description = complaint.description;
          unitNumber = complaint.unitNumber;
          status;
          timestamp = complaint.timestamp;
        };
        complaints.add(id, updatedComplaint);
      };
    };
  };

  public shared ({ caller }) func removeComplaint(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove complaints");
    };
    if (not complaints.containsKey(id)) { Runtime.trap("Complaint does not exist") };
    complaints.remove(id);
  };

  public query ({ caller }) func getComplaint(id : Text) : async Complaint {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view complaints");
    };
    switch (complaints.get(id)) {
      case (null) { Runtime.trap("Complaint does not exist") };
      case (?complaint) { complaint };
    };
  };

  public query ({ caller }) func getAllComplaints() : async [Complaint] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view complaints");
    };
    complaints.values().toArray();
  };

  //------------------------------------
  // Notice Methods
  //------------------------------------

  public shared ({ caller }) func addNotice(id : Text, title : Text, body : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add notices");
    };
    if (not notices.containsKey(id)) {
      let notice : Notice = {
        id;
        title;
        body;
        postedDate = Time.now();
      };
      notices.add(id, notice);
    };
  };

  public shared ({ caller }) func removeNotice(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove notices");
    };
    if (not notices.containsKey(id)) { Runtime.trap("Notice does not exist") };
    notices.remove(id);
  };

  public query ({ caller }) func getAllNotices() : async [Notice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notices");
    };
    notices.values().toArray();
  };

  //------------------------------------
  // Payment Methods
  //------------------------------------

  public shared ({ caller }) func addPaymentRecord(id : Text, unitNumber : Text, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add payment records");
    };
    if (payments.containsKey(id)) { Runtime.trap("Duplicate payment record ID") };
    let newPayment = {
      id;
      unitNumber;
      amount;
      paymentDate = Time.now();
      status = #pending;
    };
    payments.add(id, newPayment);
  };

  public shared ({ caller }) func markPaymentAsPaid(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark payments as paid");
    };
    switch (payments.get(id)) {
      case (null) { Runtime.trap("Payment record does not exist") };
      case (?payment) {
        let updatedPayment = {
          id = payment.id;
          unitNumber = payment.unitNumber;
          amount = payment.amount;
          paymentDate = payment.paymentDate;
          status = #paid;
        };
        payments.add(id, updatedPayment);
      };
    };
  };

  public shared ({ caller }) func removePaymentRecord(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove payment records");
    };
    if (not payments.containsKey(id)) { Runtime.trap("Payment record does not exist") };
    payments.remove(id);
  };

  public query ({ caller }) func getAllPayments() : async [PaymentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view payments");
    };
    payments.values().toArray();
  };

  public query ({ caller }) func getUnitPayments(unit : Text) : async [PaymentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view payments");
    };
    let allPayments = payments.values().toArray();
    let unitPayments = allPayments.filter(
      func(payment) {
        payment.unitNumber == unit;
      }
    );
    switch (unitPayments.size()) {
      case (0) { Runtime.trap("No payments for this unit") };
      case (_) { unitPayments };
    };
  };

  //------------------------------------
  // Maintenance Methods
  //------------------------------------

  public shared ({ caller }) func addMaintenanceRecord(
    id : Text,
    unitNumber : Text,
    memberName : Text,
    month : Nat,
    year : Nat,
    amountDue : Nat,
    paymentMethod : PaymentMethod,
    upiReference : ?Text
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add maintenance records");
    };
    if (maintenanceRecords.containsKey(id)) { Runtime.trap("Duplicate maintenance record ID") };
    let newRecord = {
      id;
      unitNumber;
      memberName;
      month;
      year;
      amountDue;
      amountPaid = 0;
      paymentDate = null;
      paymentMethod;
      upiReference;
      status = #pending;
    };
    maintenanceRecords.add(id, newRecord);
  };

  public shared ({ caller }) func markMaintenanceAsPaid(id : Text, amountPaid : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark maintenance as paid");
    };
    switch (maintenanceRecords.get(id)) {
      case (null) { Runtime.trap("Maintenance record does not exist") };
      case (?record) {
        let updatedRecord = {
          record with
          amountPaid;
          paymentDate = ?Time.now();
          status = #paid;
        };
        maintenanceRecords.add(id, updatedRecord);
      };
    };
  };

  public shared ({ caller }) func updateMaintenanceRecord(
    id : Text,
    unitNumber : Text,
    memberName : Text,
    month : Nat,
    year : Nat,
    amountDue : Nat,
    paymentMethod : PaymentMethod,
    upiReference : ?Text
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update maintenance records");
    };
    switch (maintenanceRecords.get(id)) {
      case (null) { Runtime.trap("Maintenance record does not exist") };
      case (?record) {
        let updatedRecord = {
          id;
          unitNumber;
          memberName;
          month;
          year;
          amountDue;
          amountPaid = record.amountPaid;
          paymentDate = record.paymentDate;
          paymentMethod;
          upiReference;
          status = record.status;
        };
        maintenanceRecords.add(id, updatedRecord);
      };
    };
  };

  public shared ({ caller }) func removeMaintenanceRecord(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove maintenance records");
    };
    if (not maintenanceRecords.containsKey(id)) { Runtime.trap("Maintenance record does not exist") };
    maintenanceRecords.remove(id);
  };

  public query ({ caller }) func getMaintenanceRecord(id : Text) : async MaintenanceRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view maintenance records");
    };
    switch (maintenanceRecords.get(id)) {
      case (null) { Runtime.trap("Maintenance record does not exist") };
      case (?record) { record };
    };
  };

  public query ({ caller }) func getAllMaintenanceRecords() : async [MaintenanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view maintenance records");
    };
    maintenanceRecords.values().toArray();
  };

  public query ({ caller }) func getMaintenanceByMonthYear(month : Nat, year : Nat) : async [MaintenanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view maintenance records");
    };
    let records = maintenanceRecords.values().toArray();
    records.filter(
      func(record) {
        record.month == month and record.year == year
      }
    );
  };

  public query ({ caller }) func getMaintenanceByUnit(unitNumber : Text) : async [MaintenanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view maintenance records");
    };
    let records = maintenanceRecords.values().toArray();
    records.filter(
      func(record) {
        record.unitNumber == unitNumber
      }
    );
  };

  public query ({ caller }) func getMaintenanceByStatus(status : MaintenanceStatus) : async [MaintenanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view maintenance records");
    };
    let records = maintenanceRecords.values().toArray();
    records.filter(
      func(record) {
        record.status == status;
      }
    );
  };
};
